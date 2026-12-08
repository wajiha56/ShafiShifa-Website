import React, { useState } from "react";
import { getHoneycombNode } from "../data/honeycombNodes";
import { departmentBySlug } from "../data/shafiDepartments";
import { isProviderCategory, PROVIDER_FIELD_SPECS } from "../shared/providerOnboardingFields";
import { formatWhatsAppDeliveryNote } from "./whatsappDeliveryNote";

type Tab = "orders" | "home-shifa" | "providers";

interface OrderItem {
  id?: string;
  name: string;
  quantity: number;
  price?: number;
}

interface AdminOrder {
  id: string;
  orderId: string;
  status: string;
  createdAt: string | null;
  customerName: string | null;
  contactPhone: string | null;
  deliveryAddress: string | null;
  items: OrderItem[];
  totalAmount: number | null;
  paymentMethod: string | null;
  notes: string | null;
  nextStatuses: string[];
}

interface AdminBooking {
  id: string;
  status: string;
  createdAt: string | null;
  nodeId: number | null;
  patientPhone: string | null;
  serviceType: string | null;
  preferredSlot: string | null;
  urgencyChosenByPatient: string | null;
  nextStatuses: string[];
}

interface AdminProvider {
  id: string;
  category: string | null;
  status: string;
  createdAt: string | null;
  nodeId: number | null;
  entityName: string | null;
  licenceId: string | null;
  contactWhatsapp: string | null;
  source: string | null;
  phoneVerifiedAt: string | null;
  consentPublicAt: string | null;
  consentTextVersion: string | null;
  details: Record<string, unknown>;
  reviewNote: string | null;
  reviewedBy: string | null;
  reviewedAt: string | null;
  checkedRegister: string | null;
  checkedAt: string | null;
  coldChainAvailable: boolean;
  duplicateLicence: boolean;
  publishState?: string;
  honeybeeTrackingId?: string | null;
  publishError?: string | null;
  canPublish?: boolean;
  nextStatuses: string[];
}

const ORDER_STATUS_OPTIONS = [
  { value: "pending", label: "Pending / زیر التوا" },
  { value: "confirmed", label: "Confirmed / کنفرم" },
  { value: "out_for_delivery", label: "Out for delivery / ترسیل کے لیے روانہ" },
  { value: "delivered", label: "Delivered / پہنچا دیا گیا" },
  { value: "cancelled", label: "Cancelled / منسوخ" },
] as const;

const BOOKING_STATUS_OPTIONS = [
  { value: "Pending_Dispatch", label: "Pending dispatch / روانگی کا انتظار" },
  { value: "Confirmed", label: "Confirmed / کنفرم" },
  { value: "Visited", label: "Visited / وزٹ مکمل" },
  { value: "Cancelled", label: "Cancelled / منسوخ" },
] as const;

const PROVIDER_STATUS_OPTIONS = [
  { value: "Pending_HBCS_Audit", label: "Pending audit / آڈٹ کا انتظار" },
  { value: "Needs_Info", label: "Needs info / مزید معلومات درکار" },
  { value: "Approved", label: "Approved / منظور" },
  { value: "Rejected", label: "Rejected / مسترد" },
] as const;

const STATUS_LABELS: Record<string, string> = {
  pending: "Pending / زیر التوا",
  confirmed: "Confirmed / کنفرم",
  out_for_delivery: "Out for delivery / ترسیل کے لیے روانہ",
  delivered: "Delivered / پہنچا دیا گیا",
  cancelled: "Cancelled / منسوخ",
  Pending_Dispatch: "Pending dispatch / روانگی کا انتظار",
  Confirmed: "Confirmed / کنفرم",
  Visited: "Visited / وزٹ مکمل",
  Cancelled: "Cancelled / منسوخ",
  Pending_HBCS_Audit: "Pending audit / آڈٹ کا انتظار",
  Needs_Info: "Needs info / مزید معلومات درکار",
  Approved: "Approved / منظور",
  Rejected: "Rejected / مسترد",
};

const NEXT_ACTION_LABELS: Record<string, string> = {
  confirmed: "Confirm order / آرڈر کنفرم کریں",
  out_for_delivery: "Out for delivery / ترسیل کے لیے روانہ کریں",
  delivered: "Mark delivered / پہنچا دیا گیا درج کریں",
  cancelled: "Cancel / منسوخ کریں",
  Confirmed: "Confirm visit / وزٹ کنفرم کریں",
  Visited: "Mark visited / وزٹ مکمل درج کریں",
  Cancelled: "Cancel / منسوخ کریں",
};

const CATEGORY_REGISTER: Record<string, string> = {
  Doctor: "PMDC",
  Lab: "PHC",
  Pharmacy_HBCS: "Punjab drug sale licence",
  Device_Dealer: "DRAP",
};

const CATEGORY_LABELS: Record<string, string> = {
  Doctor: "Doctor / ڈاکٹر",
  Lab: "Lab / لیبارٹری",
  Pharmacy_HBCS: "Pharmacy / فارمیسی",
  Device_Dealer: "Medical device dealer / طبی آلات ڈیلر",
  Gateway_UC: "Union council gateway (website form)",
  Allied_Health: "Allied health (website form)",
};

/** Every form field with its plain label, including the ones left blank. Website rows have no form details. */
function providerDetails(p: AdminProvider): Array<[string, string]> {
  if (p.source !== "whatsapp" || !isProviderCategory(p.category)) {
    return p.category === "Pharmacy_HBCS" ? [["Cold chain (fridge) for medicines", p.coldChainAvailable ? "Yes" : "No"]] : [];
  }
  return PROVIDER_FIELD_SPECS[p.category]
    .filter((f) => f.type !== "node" && f.type !== "consent")
    .map((f) => {
      const v = p.details[f.key];
      const dept = f.type === "department" ? departmentBySlug(String(v ?? "")) : undefined;
      const text =
        v === null || v === undefined || v === "" ? "Not provided" : v === true ? "Yes" : v === false ? "No" : dept ? `${dept.nameEn} (${dept.medicalNameEn})` : String(v);
      return [f.label.en, text];
    });
}

const PUBLISH_LABELS: Record<string, string> = {
  not_sent: "Not published",
  sent_to_honeybee: "Sent to Honeybee",
  listed: "In the public directory",
  failed: "Publishing failed",
};

const EMPTY_DRAFT = { checkedRegister: "", checkedAt: "", note: "" };

const isCancelStatus = (status: string) =>
  status === "cancelled" || status === "Cancelled";

const buttonStyle: React.CSSProperties = {
  minHeight: "44px",
  padding: "10px 14px",
};

/**
 * Admin screen for ShafiPharm orders and Home Shifa bookings. Mount at /admin/queues.
 * The admin token stays only in this tab's memory; it is never saved.
 */
export const QueuesAdminPanel: React.FC<{ onBack?: () => void }> = ({ onBack }) => {
  const handleBack = () => {
    if (onBack) onBack();
    else if (typeof window !== "undefined" && window.history.length > 1) window.history.back();
    else if (typeof window !== "undefined") window.location.assign("/");
  };
  const [token, setToken] = useState("");
  const [tab, setTab] = useState<Tab>("orders");
  const [statusFilter, setStatusFilter] = useState("");
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [providers, setProviders] = useState<AdminProvider[]>([]);
  const [reviewDrafts, setReviewDrafts] = useState<
    Record<string, { checkedRegister: string; checkedAt: string; note: string }>
  >({});
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmCancelKey, setConfirmCancelKey] = useState<string | null>(null);

  async function requestJson(url: string, init?: RequestInit) {
    const res = await fetch(url, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        "x-admin-token": token,
        ...(init?.headers ?? {}),
      },
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(
        typeof json.error === "string" ? json.error : `Request failed (${res.status})`
      );
    }
    return json;
  }

  async function loadQueue(targetTab: Tab = tab, targetStatus: string = statusFilter) {
    if (!token) return;
    setBusy(true);
    setError(null);
    setConfirmCancelKey(null);
    try {
      const query = targetStatus ? `?status=${encodeURIComponent(targetStatus)}` : "";
      if (targetTab === "orders") {
        const data = await requestJson(`/api/admin/queues/orders${query}`);
        setOrders(Array.isArray(data.orders) ? data.orders : []);
      } else if (targetTab === "home-shifa") {
        const data = await requestJson(`/api/admin/queues/home-shifa${query}`);
        setBookings(Array.isArray(data.bookings) ? data.bookings : []);
      } else {
        const data = await requestJson(`/api/admin/queues/providers${query}`);
        setProviders(Array.isArray(data.providers) ? data.providers : []);
      }
      setLoaded(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function handleTabChange(nextTab: Tab) {
    setTab(nextTab);
    setStatusFilter("");
    setConfirmCancelKey(null);
    setNotice(null);
    if (token) {
      await loadQueue(nextTab, "");
    }
  }

  async function handleFilterChange(nextStatus: string) {
    setStatusFilter(nextStatus);
    setConfirmCancelKey(null);
    if (token) {
      await loadQueue(tab, nextStatus);
    }
  }

  async function handleStatusAction(kind: Tab, id: string, nextStatus: string) {
    const actionKey = `${kind}:${id}:${nextStatus}`;
    if (isCancelStatus(nextStatus) && confirmCancelKey !== actionKey) {
      setConfirmCancelKey(actionKey);
      return;
    }

    setBusy(true);
    setError(null);
    setNotice(null);
    setConfirmCancelKey(null);
    try {
      const endpoint =
        kind === "orders"
          ? `/api/admin/queues/orders/${encodeURIComponent(id)}/status`
          : `/api/admin/queues/home-shifa/${encodeURIComponent(id)}/status`;
      const result = await requestJson(endpoint, {
        method: "POST",
        body: JSON.stringify({ status: nextStatus }),
      });

      const query = statusFilter ? `?status=${encodeURIComponent(statusFilter)}` : "";
      if (kind === "orders") {
        const data = await requestJson(`/api/admin/queues/orders${query}`);
        setOrders(Array.isArray(data.orders) ? data.orders : []);
      } else {
        const data = await requestJson(`/api/admin/queues/home-shifa${query}`);
        setBookings(Array.isArray(data.bookings) ? data.bookings : []);
      }
      setLoaded(true);

      setNotice(`Saved. ${formatWhatsAppDeliveryNote(result.whatsapp ?? { sent: false })}`);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const getDraft = (p: AdminProvider) => reviewDrafts[p.id] ?? EMPTY_DRAFT;
  const updateDraft = (id: string, patch: Partial<typeof EMPTY_DRAFT>) =>
    setReviewDrafts((prev) => ({ ...prev, [id]: { ...(prev[id] ?? EMPTY_DRAFT), ...patch } }));

  async function handleProviderReview(provider: AdminProvider, action: "approve" | "needs_info" | "reject") {
    const draft = getDraft(provider);
    const key = `provider-reject:${provider.id}`;
    if (action === "reject" && confirmCancelKey !== key) {
      setConfirmCancelKey(key);
      return;
    }
    setConfirmCancelKey(null);
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const result = await requestJson(`/api/admin/queues/providers/${encodeURIComponent(provider.id)}/review`, {
        method: "POST",
        body: JSON.stringify({
          action,
          seenStatus: provider.status,
          checkedRegister: action === "approve" ? draft.checkedRegister : undefined,
          checkedAt: action === "approve" ? draft.checkedAt : undefined,
          note: draft.note || undefined,
        }),
      });
      setReviewDrafts(({ [provider.id]: _done, ...rest }) => rest);
      await loadQueue("providers", statusFilter);
      setNotice(
        ["Saved.", result.publish?.message, result.whatsapp && formatWhatsAppDeliveryNote(result.whatsapp)].filter(Boolean).join(" ")
      );
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function handlePublish(provider: AdminProvider) {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const result = await requestJson(`/api/admin/queues/providers/${encodeURIComponent(provider.id)}/publish`, { method: "POST" });
      await loadQueue("providers", statusFilter);
      setNotice(result.publish?.message ?? "Done.");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const filterOptions =
    tab === "orders"
      ? ORDER_STATUS_OPTIONS
      : tab === "home-shifa"
        ? BOOKING_STATUS_OPTIONS
        : PROVIDER_STATUS_OPTIONS;

  return (
    <div className="ssl-root">
      <div className="ssl-wrap">
        <header className="ssl-head">
          <div className="ssl-brand">
            <span className="ssl-brand-en">Queues admin</span>
            <span className="ssl-brand-ur" lang="ur">
              شافی شفا
            </span>
          </div>
          <div className="ssl-head-right">
            <button
              type="button"
              className="ssl-lang"
              style={{ ...buttonStyle, cursor: "pointer" }}
              onClick={handleBack}
              aria-label="Back page"
            >
              ← Back / واپس
            </button>
            <label className="ssl-select" htmlFor="queues-admin-token">
              Admin token
              <input
                id="queues-admin-token"
                type="password"
                autoComplete="off"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                style={{ minHeight: "44px" }}
              />
            </label>
            <button
              type="button"
              className="ssl-lang"
              style={buttonStyle}
              disabled={!token || busy}
              onClick={() => loadQueue(tab, statusFilter)}
            >
              Load
            </button>
          </div>
        </header>

        {error && (
          <div role="alert" className="ssl-admin-msg ssl-admin-msg--err">
            {error}
          </div>
        )}

        {notice && (
          <div role="status" className="ssl-admin-msg">
            {notice}
          </div>
        )}

        <div
          role="tablist"
          aria-label="Queue sections"
          style={{ display: "flex", flexWrap: "wrap", gap: "8px", margin: "12px 0" }}
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === "orders"}
            className="ssl-lang"
            style={{
              ...buttonStyle,
              fontWeight: tab === "orders" ? 700 : 400,
            }}
            onClick={() => handleTabChange("orders")}
          >
            ShafiPharm orders / شفا فارم آرڈرز
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "home-shifa"}
            className="ssl-lang"
            style={{
              ...buttonStyle,
              fontWeight: tab === "home-shifa" ? 700 : 400,
            }}
            onClick={() => handleTabChange("home-shifa")}
          >
            Home Shifa / ہوم شفا
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "providers"}
            className="ssl-lang"
            style={{
              ...buttonStyle,
              fontWeight: tab === "providers" ? 700 : 400,
            }}
            onClick={() => handleTabChange("providers")}
          >
            Providers / فراہم کنندگان
          </button>
        </div>

        <div style={{ margin: "12px 0" }}>
          <label className="ssl-select" htmlFor="queues-status-filter">
            Status filter / حیثیت
            <select
              id="queues-status-filter"
              value={statusFilter}
              onChange={(e) => handleFilterChange(e.target.value)}
              style={{ minHeight: "44px" }}
            >
              <option value="">All / سب</option>
              {filterOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {tab === "orders" ? (
          <section aria-label="ShafiPharm orders">
            {loaded && orders.length === 0 && (
              <p className="ssl-admin-summary">No orders found.</p>
            )}
            <div className="ssl-admin-grid">
              {orders.map((order) => (
                <article key={order.id} className="ssl-area">
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      flexWrap: "wrap",
                      gap: "8px",
                    }}
                  >
                    {order.orderId && <strong>{order.orderId}</strong>}
                    <span>{STATUS_LABELS[order.status] ?? order.status}</span>
                  </div>

                  {order.createdAt && <div>Time: {order.createdAt}</div>}
                  {order.customerName && <div>Customer: {order.customerName}</div>}
                  {order.contactPhone && <div>Phone: {order.contactPhone}</div>}
                  {order.deliveryAddress && <div>Address: {order.deliveryAddress}</div>}

                  {order.items.length > 0 && (
                    <ul>
                      {order.items.map((item, idx) => (
                        <li key={item.id ?? `${order.id}-item-${idx}`}>
                          {item.name} × {item.quantity}
                        </li>
                      ))}
                    </ul>
                  )}

                  {order.totalAmount != null && (
                    <div>Total: Rs. {order.totalAmount}</div>
                  )}
                  {order.paymentMethod && <div>Payment: {order.paymentMethod}</div>}
                  {order.notes && <div>Notes: {order.notes}</div>}

                  {order.nextStatuses.length > 0 && (
                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: "8px",
                        marginTop: "12px",
                      }}
                    >
                      {order.nextStatuses.map((next) => {
                        const actionKey = `orders:${order.id}:${next}`;
                        const confirming =
                          isCancelStatus(next) && confirmCancelKey === actionKey;
                        const label = confirming
                          ? "Tap again to cancel / منسوخ کرنے کے لیے دوبارہ دبائیں"
                          : NEXT_ACTION_LABELS[next] ?? next;
                        return (
                          <button
                            key={next}
                            type="button"
                            className="ssl-lang"
                            style={buttonStyle}
                            disabled={busy}
                            onClick={() => handleStatusAction("orders", order.id, next)}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </article>
              ))}
            </div>
          </section>
        ) : tab === "home-shifa" ? (
          <section aria-label="Home Shifa bookings">
            {loaded && bookings.length === 0 && (
              <p className="ssl-admin-summary">No bookings found.</p>
            )}
            <div className="ssl-admin-grid">
              {bookings.map((booking) => (
                <article key={booking.id} className="ssl-area">
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      flexWrap: "wrap",
                      gap: "8px",
                    }}
                  >
                    {booking.id && <strong>{booking.id}</strong>}
                    <span>{STATUS_LABELS[booking.status] ?? booking.status}</span>
                  </div>

                  {booking.createdAt && <div>Time: {booking.createdAt}</div>}
                  {booking.nodeId != null && <div>Node: {booking.nodeId}</div>}
                  {booking.serviceType && <div>Service: {booking.serviceType}</div>}
                  {booking.preferredSlot && <div>Slot: {booking.preferredSlot}</div>}
                  {booking.patientPhone && <div>Phone: {booking.patientPhone}</div>}
                  {booking.urgencyChosenByPatient && (
                    <div>
                      Urgency chosen by patient / مریض کی منتخب کردہ ترجیح:{" "}
                      {booking.urgencyChosenByPatient}
                    </div>
                  )}

                  {booking.nextStatuses.length > 0 && (
                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: "8px",
                        marginTop: "12px",
                      }}
                    >
                      {booking.nextStatuses.map((next) => {
                        const actionKey = `home-shifa:${booking.id}:${next}`;
                        const confirming =
                          isCancelStatus(next) && confirmCancelKey === actionKey;
                        const label = confirming
                          ? "Tap again to cancel / منسوخ کرنے کے لیے دوبارہ دبائیں"
                          : NEXT_ACTION_LABELS[next] ?? next;
                        return (
                          <button
                            key={next}
                            type="button"
                            className="ssl-lang"
                            style={buttonStyle}
                            disabled={busy}
                            onClick={() =>
                              handleStatusAction("home-shifa", booking.id, next)
                            }
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </article>
              ))}
            </div>
          </section>
        ) : (
          <section aria-label="Provider applications">
            <p className="ssl-admin-summary">
              Approve records your licence check, then sends a doctor to Honeybee or adds a lab or pharmacy to the public directory.
            </p>
            {loaded && providers.length === 0 && (
              <p className="ssl-admin-summary">No provider applications found.</p>
            )}
            <div className="ssl-admin-grid">
              {providers.map((provider) => {
                const draft = getDraft(provider);
                const details = providerDetails(provider);
                const canApprove = provider.nextStatuses.includes("Approved");
                const canNeedsInfo = provider.nextStatuses.includes("Needs_Info");
                const canReject = provider.nextStatuses.includes("Rejected");

                return (
                  <article key={provider.id} className="ssl-area">
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        flexWrap: "wrap",
                        gap: "8px",
                      }}
                    >
                      <strong>{provider.entityName ?? "Not provided"}</strong>
                      <span>{STATUS_LABELS[provider.status] ?? provider.status}</span>
                    </div>

                    {provider.duplicateLicence && (
                      <div role="alert" className="ssl-admin-msg ssl-admin-msg--err">
                        Warning: another application has the same licence number ({provider.licenceId}).
                      </div>
                    )}

                    <div>Category: {CATEGORY_LABELS[provider.category ?? ""] ?? "Not provided"}</div>
                    <div>Licence: {provider.licenceId ?? "Not provided"}</div>
                    <div>Area: {provider.nodeId == null ? "Not provided" : `${getHoneycombNode(provider.nodeId).area_en} (node ${provider.nodeId})`}</div>
                    <div>WhatsApp: {provider.contactWhatsapp ?? "Not provided"}</div>
                    <div>Source: {provider.source ?? "Not provided"}</div>
                    <div>Submitted: {provider.createdAt ?? "Not provided"}</div>
                    {provider.status === "Approved" && provider.checkedRegister && provider.checkedAt && (
                      <div>
                        Licence checked by Shafi Shifa on {provider.checkedAt.slice(0, 10)} ({provider.checkedRegister})
                      </div>
                    )}
                    {provider.status === "Approved" && (
                      <div>
                        {PUBLISH_LABELS[provider.publishState ?? "not_sent"]}
                        {provider.publishError && `: ${provider.publishError}`}
                      </div>
                    )}
                    {provider.honeybeeTrackingId && <div>Honeybee tracking id: {provider.honeybeeTrackingId}</div>}
                    {provider.canPublish && (
                      <button type="button" className="ssl-lang" style={buttonStyle} disabled={busy} onClick={() => handlePublish(provider)}>
                        {provider.publishState === "failed" ? "Retry / دوبارہ کوشش کریں" : "Publish / شائع کریں"}
                      </button>
                    )}
                    {provider.reviewNote && <div>Review note: {provider.reviewNote}</div>}

                    {details.map(([label, value]) => (
                      <div key={label}>
                        <strong>{label}:</strong> {value}
                      </div>
                    ))}

                    {provider.nextStatuses.length > 0 && (
                      <div style={{ marginTop: "12px", display: "grid", gap: "8px" }}>
                        {canApprove && (
                          <>
                            <label className="ssl-select">
                              Official register
                              <select
                                value={draft.checkedRegister}
                                onChange={(e) =>
                                  updateDraft(provider.id, { checkedRegister: e.target.value })
                                }
                                style={{ minHeight: "44px" }}
                              >
                                <option value="">Select register</option>
                                <option value={CATEGORY_REGISTER[provider.category ?? ""]}>
                                  {CATEGORY_REGISTER[provider.category ?? ""]}
                                </option>
                              </select>
                            </label>
                            <label className="ssl-select">
                              Licence checked date
                              <input
                                type="date"
                                value={draft.checkedAt}
                                onChange={(e) =>
                                  updateDraft(provider.id, { checkedAt: e.target.value })
                                }
                                style={{ minHeight: "44px" }}
                              />
                            </label>
                          </>
                        )}

                        <label className="ssl-select">
                          Review note (3–500 chars for Needs info / Reject)
                          <textarea
                            rows={2}
                            maxLength={500}
                            value={draft.note}
                            onChange={(e) =>
                              updateDraft(provider.id, { note: e.target.value })
                            }
                          />
                        </label>

                        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                          {canApprove && (
                            <button
                              type="button"
                              className="ssl-lang"
                              style={buttonStyle}
                              disabled={busy || !draft.checkedRegister || !draft.checkedAt}
                              onClick={() => handleProviderReview(provider, "approve")}
                            >
                              Approve / منظور کریں
                            </button>
                          )}
                          {canNeedsInfo && (
                            <button
                              type="button"
                              className="ssl-lang"
                              style={buttonStyle}
                              disabled={busy}
                              onClick={() => handleProviderReview(provider, "needs_info")}
                            >
                              Needs info / مزید معلومات
                            </button>
                          )}
                          {canReject && (
                            <button
                              type="button"
                              className="ssl-lang"
                              style={buttonStyle}
                              disabled={busy}
                              onClick={() => handleProviderReview(provider, "reject")}
                            >
                              {confirmCancelKey === `provider-reject:${provider.id}`
                                ? "Tap again: reject is final / مستقل مسترد کرنے کے لیے دوبارہ دبائیں"
                                : "Reject / مسترد کریں"}
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default QueuesAdminPanel;
