import React, { useEffect, useState } from 'react';
import { authedJson } from '../lib/api';

interface ReportRow { id: string; providerName?: string; reason?: string; status?: string; createdAt?: string }
interface ReferralRow { id: string; category?: string; urgency?: string; status?: string; destination?: string; createdAt?: string }

const STATUS_LABELS: Record<string, string> = {
  pending: 'Under review',
  sent: 'Sent',
  accepted: 'Accepted',
  seen: 'Seen',
  closed: 'Closed',
};

const fmtDate = (iso?: string) => (iso ? new Date(iso).toLocaleDateString('en-PK') : '');

/** The signed-in user's own problem reports and referrals, shown in My Health. */
export const MyActivityLists: React.FC = () => {
  const [reports, setReports] = useState<ReportRow[] | null>(null);
  const [referrals, setReferrals] = useState<ReferralRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([authedJson('/api/reports/list'), authedJson('/api/referrals/list')])
      .then(([rep, ref]) => {
        if (cancelled) return;
        setReports(rep?.success ? rep.reports : []);
        setReferrals(ref?.success ? ref.referrals : []);
      })
      .catch(() => !cancelled && setError('Could not load your activity right now.'));
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) return <p className="text-xs text-red-800">{error}</p>;
  if (!reports || !referrals) return <p className="text-xs text-stone-500">Loading your activity…</p>;

  return (
    <div className="space-y-4 text-xs">
      <div>
        <h4 className="font-semibold text-stone-800 mb-1.5">My Referrals</h4>
        {referrals.length === 0 ? (
          <p className="text-stone-500">No referrals yet.</p>
        ) : (
          <ul className="space-y-1.5">
            {referrals.map((r) => (
              <li key={r.id} className="flex justify-between gap-2 p-2 rounded-lg bg-[#FAF7F0] border border-stone-200">
                <span>
                  {r.category}
                  {r.urgency === 'urgent' && <strong className="text-red-800"> · Urgent</strong>}
                  <span className="text-stone-500"> · {fmtDate(r.createdAt)}</span>
                </span>
                <span className="font-semibold text-emerald-900">{STATUS_LABELS[r.status || ''] || r.status}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div>
        <h4 className="font-semibold text-stone-800 mb-1.5">My Problem Reports</h4>
        {reports.length === 0 ? (
          <p className="text-stone-500">You haven't reported any problems.</p>
        ) : (
          <ul className="space-y-1.5">
            {reports.map((r) => (
              <li key={r.id} className="flex justify-between gap-2 p-2 rounded-lg bg-[#FAF7F0] border border-stone-200">
                <span>
                  {r.providerName}: {r.reason}
                  <span className="text-stone-500"> · {fmtDate(r.createdAt)}</span>
                </span>
                <span className="font-semibold text-emerald-900">{STATUS_LABELS[r.status || ''] || r.status}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};
