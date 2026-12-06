import React, { useState } from "react";

type Tab = "orders" | "home-shifa";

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
      } else {
        const data = await requestJson(`/api/admin/queues/home-shifa${query}`);
        setBookings(Array.isArray(data.bookings) ? data.bookings : []);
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

      if (result.whatsapp?.sent) {
        setNotice("Saved. WhatsApp sent.");
      } else {
        const reason = result.whatsapp?.reason ?? "unavailable";
        setNotice(`Saved. WhatsApp not sent (${reason}).`);
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const filterOptions =
    tab === "orders" ? ORDER_STATUS_OPTIONS : BOOKING_STATUS_OPTIONS;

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
        ) : (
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
        )}
      </div>
    </div>
  );
};

export default QueuesAdminPanel;
