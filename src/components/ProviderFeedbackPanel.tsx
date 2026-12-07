import React, { useEffect, useState } from 'react';
import { ThumbsUp, ThumbsDown, Flag } from 'lucide-react';
import { authedJson, NotSignedInError } from '../lib/api';

export const REPORT_REASONS = [
  'Doctor was not available at the listed time',
  'Charged more than the listed fee',
  'Wrong or outdated listing details',
  'Rude or unprofessional behaviour',
  'Other',
];

interface Props {
  providerId: string;
  providerName: string;
  onSignInPrompt: () => void;
}

/** "Was this doctor helpful?" plus "Report a problem", shown under a doctor's booking form. */
export const ProviderFeedbackPanel: React.FC<Props> = ({ providerId, providerName, onSignInPrompt }) => {
  const [summary, setSummary] = useState<{ display: boolean; percentage?: number; total?: number } | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [showReport, setShowReport] = useState(false);
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [details, setDetails] = useState('');
  const [reportMsg, setReportMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/feedback/summary/${encodeURIComponent(providerId)}`)
      .then((r) => r.json())
      .then((d) => !cancelled && d?.success && setSummary(d))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [providerId]);

  const handleError = (err: unknown, setMsg: (m: string) => void) => {
    if (err instanceof NotSignedInError) {
      onSignInPrompt();
      setMsg('Please sign in first, then try again.');
    } else {
      setMsg('Something went wrong. Please check your connection and try again.');
    }
  };

  const sendFeedback = async (helpful: boolean) => {
    setBusy(true);
    try {
      const data = await authedJson('/api/feedback/submit', { body: { providerId, helpful } });
      setFeedbackMsg(data?.success && !data?.error ? 'Thank you, your feedback was recorded.' : 'Feedback could not be saved right now.');
    } catch (err) {
      handleError(err, setFeedbackMsg);
    } finally {
      setBusy(false);
    }
  };

  const sendReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const data = await authedJson('/api/reports/create', {
        body: { providerId, providerName, reason, detailsText: details.trim() },
      });
      if (data?.success) {
        setReportMsg('Report sent. Our team will review it.');
        setDetails('');
        setShowReport(false);
      } else {
        setReportMsg(data?.error || 'Report could not be sent right now.');
      }
    } catch (err) {
      handleError(err, setReportMsg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section aria-label="Patient feedback" className="pt-4 border-t border-stone-200 space-y-3 text-xs">
      <div className="flex items-center justify-between gap-3">
        <span className="font-semibold text-stone-800">Was this doctor helpful?</span>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => sendFeedback(true)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-emerald-700/40 text-emerald-900 hover:bg-emerald-50 disabled:opacity-60"
          >
            <ThumbsUp className="w-3.5 h-3.5" /> Yes
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => sendFeedback(false)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-stone-300 text-stone-700 hover:bg-[#FAF7F0] disabled:opacity-60"
          >
            <ThumbsDown className="w-3.5 h-3.5" /> No
          </button>
        </div>
      </div>

      <p className="text-stone-500">
        {summary?.display
          ? `${summary.percentage}% of ${summary.total} patients found this doctor helpful.`
          : 'A helpfulness score appears after 10 patient responses.'}
      </p>
      {feedbackMsg && <p role="status" className="text-emerald-900">{feedbackMsg}</p>}

      {!showReport ? (
        <button
          type="button"
          onClick={() => setShowReport(true)}
          className="inline-flex items-center gap-1 text-red-800 hover:underline"
        >
          <Flag className="w-3.5 h-3.5" /> Report a problem with this listing
        </button>
      ) : (
        <form onSubmit={sendReport} className="space-y-2">
          <label className="block text-stone-700" htmlFor="report-reason">What went wrong?</label>
          <select
            id="report-reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[#FAF7F0] border border-stone-300 text-sm text-stone-900"
          >
            {REPORT_REASONS.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
          <textarea
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            maxLength={500}
            rows={2}
            placeholder="Details (optional, please don't include medical information)"
            className="w-full px-3 py-2 rounded-xl bg-[#FAF7F0] border border-stone-300 text-sm text-stone-900"
          />
          <div className="flex gap-2">
            <button type="submit" disabled={busy} className="px-3 py-1.5 rounded-lg bg-[#B91C1C] text-white font-semibold hover:bg-red-800 disabled:opacity-60">
              Send Report
            </button>
            <button type="button" onClick={() => setShowReport(false)} className="px-3 py-1.5 rounded-lg border border-stone-300 text-stone-700">
              Cancel
            </button>
          </div>
        </form>
      )}
      {reportMsg && <p role="status" className="text-stone-800">{reportMsg}</p>}
    </section>
  );
};
