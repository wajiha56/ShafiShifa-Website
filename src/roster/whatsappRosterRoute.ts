import express, { Request, Response } from "express";
import { createRosterWebhookHandler } from "./createGujranwalaWebhook";
import { verifyWhatsAppSignature256 } from "./verifyWhatsAppSignature";

type Handler = ReturnType<typeof createRosterWebhookHandler>;

interface IncomingText {
  id: string;
  from: string;
  body: string;
  /** WhatsApp user id, when Meta sends it beside the phone. */
  bsuid?: string;
}

/** Pull every inbound text message out of a Meta webhook payload. */
export function extractTextMessages(body: unknown): IncomingText[] {
  const out: IncomingText[] = [];
  const entries = (body as { entry?: unknown[] })?.entry ?? [];
  for (const entry of entries as { changes?: { value?: { messages?: unknown[] } }[] }[]) {
    for (const change of entry.changes ?? []) {
      for (const m of (change.value?.messages ?? []) as {
        id?: string; from?: string; from_user_id?: string; type?: string; text?: { body?: string };
      }[]) {
        if (m.type === "text" && m.from && m.text?.body) {
          const bsuid = typeof m.from_user_id === "string" ? m.from_user_id.trim() : "";
          out.push({ id: m.id ?? "", from: m.from, body: m.text.body, ...(bsuid ? { bsuid } : {}) });
        }
      }
    }
  }
  return out;
}

export interface HiddenNumberText {
  id: string;
  bsuid: string;
  body: string;
}

/** Inbound text messages from WhatsApp username users where `from` is omitted and `from_user_id` (BSUID) is present. */
export function extractHiddenNumberTexts(body: unknown): HiddenNumberText[] {
  const out: HiddenNumberText[] = [];
  const entries = (body as { entry?: unknown[] })?.entry ?? [];
  for (const entry of entries as { changes?: { value?: { messages?: unknown[] } }[] }[]) {
    for (const change of entry.changes ?? []) {
      for (const m of (change.value?.messages ?? []) as {
        id?: string;
        from?: string;
        from_user_id?: string;
        type?: string;
        text?: { body?: string };
      }[]) {
        if (m.type === "text" && !m.from && typeof m.from_user_id === "string" && m.from_user_id.trim() && m.text?.body) {
          out.push({
            id: m.id ?? "",
            bsuid: m.from_user_id.trim(),
            body: m.text.body,
          });
        }
      }
    }
  }
  return out;
}

export interface SharedContactMessage {
  id: string;
  bsuid: string;
  phone: string;
}

/** Inbound shared contacts where contacts[0].origin === "contact_request" only. */
export function extractSharedContacts(body: unknown): SharedContactMessage[] {
  const out: SharedContactMessage[] = [];
  const entries = (body as { entry?: unknown[] })?.entry ?? [];
  for (const entry of entries as { changes?: { value?: { messages?: unknown[] } }[] }[]) {
    for (const change of entry.changes ?? []) {
      for (const m of (change.value?.messages ?? []) as {
        id?: string;
        from?: string;
        from_user_id?: string;
        type?: string;
        contacts?: Array<{
          origin?: string;
          phones?: Array<{ phone?: string; wa_id?: string }>;
        }>;
      }[]) {
        if (m.type !== "contacts") continue;
        const firstContact = Array.isArray(m.contacts) ? m.contacts[0] : undefined;
        if (!firstContact || firstContact.origin !== "contact_request") continue;
        const firstPhone = Array.isArray(firstContact.phones) ? firstContact.phones[0] : undefined;
        const rawPhone = (firstPhone?.wa_id || firstPhone?.phone || "").trim();
        if (!rawPhone) continue;
        const bsuid = typeof m.from_user_id === "string" ? m.from_user_id.trim() : "";
        out.push({
          id: m.id ?? "",
          bsuid,
          phone: rawPhone,
        });
      }
    }
  }
  return out;
}

export interface IncomingButtonReply {
  id: string;
  from: string;
  buttonId: string;
}

/** Taps on interactive reply buttons (type "interactive", interactive.type "button_reply"). */
export function extractButtonReplies(body: unknown): IncomingButtonReply[] {
  const out: IncomingButtonReply[] = [];
  const entries = (body as { entry?: unknown[] })?.entry ?? [];
  for (const entry of entries as { changes?: { value?: { messages?: unknown[] } }[] }[]) {
    for (const change of entry.changes ?? []) {
      for (const m of (change.value?.messages ?? []) as {
        id?: string; from?: string; type?: string; interactive?: { type?: string; button_reply?: { id?: string } };
      }[]) {
        const buttonId = m.interactive?.button_reply?.id;
        if (m.type === "interactive" && m.interactive?.type === "button_reply" && m.from && buttonId) {
          out.push({ id: m.id ?? "", from: m.from, buttonId });
        }
      }
    }
  }
  return out;
}

export interface IncomingTemplateButtonReply {
  id: string;
  from: string;
  payload: string;
  text: string;
  timestamp?: string;
}

/** Taps on approved template quick-reply buttons (type "button" with button.payload). */
export function extractTemplateButtonReplies(body: unknown): IncomingTemplateButtonReply[] {
  const out: IncomingTemplateButtonReply[] = [];
  const entries = (body as { entry?: unknown[] })?.entry ?? [];
  for (const entry of entries as { changes?: { value?: { messages?: unknown[] } }[] }[]) {
    for (const change of entry.changes ?? []) {
      for (const m of (change.value?.messages ?? []) as {
        id?: string; from?: string; type?: string; timestamp?: string;
        button?: { payload?: string; text?: string };
      }[]) {
        if (m.type === "button" && m.from && m.button?.payload) {
          out.push({ id: m.id ?? "", from: m.from, payload: m.button.payload, text: m.button.text ?? "", timestamp: m.timestamp });
        }
      }
    }
  }
  return out;
}

export function createWhatsAppRosterRouter(params: {
  handleCommand: Handler;
  verifyToken: string;
  sendWhatsAppReply?: (toPhone: string, body: string) => Promise<void>;
  /** Unknown numbers get no reply by default (avoids spam and messaging cost). */
  replyToUnauthorized?: boolean;
  /** Route path inside the router. Default "/webhooks/whatsapp/roster"; use "/" when mounting at a prefix. */
  path?: string;
  /**
   * Meta app secret. When set, every POST must carry a valid X-Hub-Signature-256.
   * The router reads the raw body itself, so mount it BEFORE any app-wide express.json().
   */
  appSecret?: string;
}) {
  const router = express.Router();
  const path = params.path ?? "/webhooks/whatsapp/roster";
  // Meta redelivers webhooks; remember recent message IDs so a command runs once.
  const seen = new Map<string, number>();
  const SEEN_TTL_MS = 24 * 60 * 60 * 1000;

  router.get(path, (req: Request, res: Response) => {
    if (
      req.query["hub.mode"] === "subscribe" &&
      req.query["hub.verify_token"] === params.verifyToken
    ) {
      return res.status(200).send(String(req.query["hub.challenge"] ?? ""));
    }
    return res.status(403).json({ error: "Invalid webhook verify token" });
  });

  const captureRaw = express.json({
    limit: "1mb",
    verify: (req, _res, buf) => {
      (req as Request & { rawBody?: Buffer }).rawBody = Buffer.from(buf);
    },
  });

  router.post(path, captureRaw, async (req: Request & { rawBody?: Buffer }, res: Response) => {
    if (params.appSecret) {
      const ok =
        !!req.rawBody &&
        verifyWhatsAppSignature256({
          rawBody: req.rawBody,
          signatureHeader: req.header("x-hub-signature-256"),
          appSecret: params.appSecret,
        });
      if (!ok) {
        if (!req.rawBody) {
          console.error("[Shafi Shifa Roster] No raw body: mount the roster router before app.use(express.json()).");
        }
        return res.status(401).json({ error: "Invalid X-Hub-Signature-256" });
      }
    }
    // Acknowledge at once: any non-200 makes Meta retry the same event.
    res.status(200).json({ received: true });

    const nowMs = Date.now();
    for (const [id, t] of seen) if (nowMs - t > SEEN_TTL_MS) seen.delete(id);

    for (const msg of extractTextMessages(req.body)) {
      if (msg.id && seen.has(msg.id)) continue;
      if (msg.id) seen.set(msg.id, nowMs);
      try {
        const result = await params.handleCommand({
          fromPhone: msg.from,
          messageText: msg.body,
          receivedAt: new Date(),
        });
        console.log(`[Shafi Shifa Roster] ${result.status}`);
        const shouldReply =
          params.sendWhatsAppReply &&
          (result.status !== "unauthorized" || params.replyToUnauthorized);
        if (shouldReply) await params.sendWhatsAppReply!(msg.from, result.replyText);
      } catch (err) {
        console.error("[Shafi Shifa Roster] webhook processing failed", err);
      }
    }
  });

  return router;
}
