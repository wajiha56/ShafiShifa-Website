import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";
import { QueuesAdminPanel } from "../admin/QueuesAdminPanel";

const DEVANAGARI_RE = new RegExp("[\\u0900-\\u097F]");

function jsonResponse(body: unknown, status = 200) {
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  } as Response);
}

describe("QueuesAdminPanel", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("shows an alert error when the admin token is wrong", async () => {
    fetchMock.mockImplementationOnce(() =>
      jsonResponse({ error: "Wrong admin token" }, 401)
    );

    const { container } = render(<QueuesAdminPanel />);
    fireEvent.change(screen.getByLabelText(/Admin token/i), {
      target: { value: "bad-token-value" },
    });
    fireEvent.click(screen.getByRole("button", { name: /^Load$/i }));

    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toContain("Wrong admin token");
    expect(DEVANAGARI_RE.test(container.textContent ?? "")).toBe(false);
  });

  it("loads orders and filters by status", async () => {
    fetchMock
      .mockImplementationOnce(() =>
        jsonResponse({
          orders: [
            {
              id: "ord_1",
              orderId: "ORD-101",
              status: "pending",
              createdAt: "2026-12-06T09:00:00Z",
              customerName: null,
              contactPhone: "0300***123",
              deliveryAddress: "Satellite Town, Gujranwala",
              items: [{ id: "i1", name: "Paracetamol", quantity: 2, price: 100 }],
              totalAmount: 200,
              paymentMethod: "COD",
              notes: null,
              nextStatuses: ["confirmed", "cancelled"],
            },
          ],
        })
      )
      .mockImplementationOnce(() =>
        jsonResponse({
          orders: [
            {
              id: "ord_2",
              orderId: "ORD-102",
              status: "confirmed",
              createdAt: "2026-12-06T09:30:00Z",
              customerName: null,
              contactPhone: null,
              deliveryAddress: "Model Town, Gujranwala",
              items: [],
              totalAmount: 450,
              paymentMethod: null,
              notes: "Call on arrival",
              nextStatuses: ["out_for_delivery", "cancelled"],
            },
          ],
        })
      );

    const { container } = render(<QueuesAdminPanel />);
    fireEvent.change(screen.getByLabelText(/Admin token/i), {
      target: { value: "valid-secret-token-1234567890" },
    });
    fireEvent.click(screen.getByRole("button", { name: /^Load$/i }));

    expect(await screen.findByText("ORD-101")).toBeTruthy();
    expect(screen.getByText(/Paracetamol × 2/)).toBeTruthy();
    expect(screen.getByText(/Rs\. 200/)).toBeTruthy();

    fireEvent.change(screen.getByLabelText(/Status filter/i), {
      target: { value: "confirmed" },
    });

    expect(await screen.findByText("ORD-102")).toBeTruthy();
    expect(fetchMock).toHaveBeenLastCalledWith(
      "/api/admin/queues/orders?status=confirmed",
      expect.objectContaining({
        headers: expect.objectContaining({
          "x-admin-token": "valid-secret-token-1234567890",
        }),
      })
    );
    expect(DEVANAGARI_RE.test(container.textContent ?? "")).toBe(false);
  });

  it("POSTs next status, reloads the list, and shows the WhatsApp result", async () => {
    fetchMock
      .mockImplementationOnce(() =>
        jsonResponse({
          orders: [
            {
              id: "ord_1",
              orderId: "ORD-101",
              status: "pending",
              createdAt: null,
              customerName: null,
              contactPhone: null,
              deliveryAddress: null,
              items: [],
              totalAmount: null,
              paymentMethod: null,
              notes: null,
              nextStatuses: ["confirmed", "cancelled"],
            },
          ],
        })
      )
      .mockImplementationOnce(() =>
        jsonResponse({
          ok: true,
          id: "ord_1",
          status: "confirmed",
          whatsapp: { sent: true },
        })
      )
      .mockImplementationOnce(() =>
        jsonResponse({
          orders: [
            {
              id: "ord_1",
              orderId: "ORD-101",
              status: "confirmed",
              createdAt: null,
              customerName: null,
              contactPhone: null,
              deliveryAddress: null,
              items: [],
              totalAmount: null,
              paymentMethod: null,
              notes: null,
              nextStatuses: ["out_for_delivery", "cancelled"],
            },
          ],
        })
      );

    render(<QueuesAdminPanel />);
    fireEvent.change(screen.getByLabelText(/Admin token/i), {
      target: { value: "valid-secret-token-1234567890" },
    });
    fireEvent.click(screen.getByRole("button", { name: /^Load$/i }));

    const confirmBtn = await screen.findByRole("button", {
      name: /Confirm order/i,
    });
    fireEvent.click(confirmBtn);

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/admin/queues/orders/ord_1/status",
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify({ status: "confirmed" }),
        })
      );
    });

    expect(await screen.findByText("Saved. WhatsApp sent.")).toBeTruthy();
  });

  it("requires two clicks to cancel", async () => {
    fetchMock
      .mockImplementationOnce(() =>
        jsonResponse({
          orders: [
            {
              id: "ord_9",
              orderId: "ORD-109",
              status: "pending",
              createdAt: null,
              customerName: null,
              contactPhone: null,
              deliveryAddress: null,
              items: [],
              totalAmount: null,
              paymentMethod: null,
              notes: null,
              nextStatuses: ["confirmed", "cancelled"],
            },
          ],
        })
      )
      .mockImplementationOnce(() =>
        jsonResponse({
          ok: true,
          id: "ord_9",
          status: "cancelled",
          whatsapp: { sent: false, reason: "no_valid_phone" },
        })
      )
      .mockImplementationOnce(() => jsonResponse({ orders: [] }));

    render(<QueuesAdminPanel />);
    fireEvent.change(screen.getByLabelText(/Admin token/i), {
      target: { value: "valid-secret-token-1234567890" },
    });
    fireEvent.click(screen.getByRole("button", { name: /^Load$/i }));

    const cancelBtn = await screen.findByRole("button", {
      name: /Cancel \/ منسوخ کریں/i,
    });
    fireEvent.click(cancelBtn);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const secondClickBtn = screen.getByRole("button", {
      name: /Tap again to cancel \/ منسوخ کرنے کے لیے دوبارہ دبائیں/i,
    });
    fireEvent.click(secondClickBtn);

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/admin/queues/orders/ord_9/status",
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify({ status: "cancelled" }),
        })
      );
    });

    expect(
      await screen.findByText("Saved. Not sent: no valid Pakistani mobile number.")
    ).toBeTruthy();
  });

  it("loads Home Shifa bookings on the Home Shifa tab without Devanagari", async () => {
    fetchMock
      .mockImplementationOnce(() => jsonResponse({ orders: [] }))
      .mockImplementationOnce(() =>
        jsonResponse({
          bookings: [
            {
              id: "bk_1",
              status: "Pending_Dispatch",
              createdAt: "2026-12-06T10:00:00Z",
              nodeId: 4,
              patientPhone: "0300***456",
              serviceType: "Nursing visit",
              preferredSlot: "Morning",
              urgencyChosenByPatient: "Routine",
              nextStatuses: ["Confirmed", "Cancelled"],
            },
          ],
        })
      );

    const { container } = render(<QueuesAdminPanel />);
    fireEvent.change(screen.getByLabelText(/Admin token/i), {
      target: { value: "valid-secret-token-1234567890" },
    });
    fireEvent.click(screen.getByRole("button", { name: /^Load$/i }));

    await screen.findByText("No orders found.");

    fireEvent.click(screen.getByRole("tab", { name: /Home Shifa/i }));

    expect(await screen.findByText("bk_1")).toBeTruthy();
    expect(screen.getByText(/Nursing visit/)).toBeTruthy();
    expect(
      screen.getByText(/Urgency chosen by patient \/ مریض کی منتخب کردہ ترجیح: Routine/)
    ).toBeTruthy();
    expect(DEVANAGARI_RE.test(container.textContent ?? "")).toBe(false);
  });
});
