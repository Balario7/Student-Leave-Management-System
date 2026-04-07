import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Copy, Mail, Clock, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import { getLeaveById } from '../features/leave/leave.api';

function LeavePreviewPage() {
  const [searchParams] = useSearchParams();
  const [leave, setLeave] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeRecipient, setActiveRecipient] = useState('Principal');

  const leaveId = searchParams.get('leaveId');

  useEffect(() => {
    if (!leaveId) {
      setLoading(false);
      return;
    }

    const load = async () => {
      try {
        const response = await getLeaveById(leaveId);
        setLeave(response);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [leaveId]);

  const recipients = useMemo(
    () => Object.keys(leave?.finalDrafts || {}),
    [leave],
  );

  const currentDraft = leave?.finalDrafts?.[activeRecipient];

  const copyCurrent = async () => {
    if (!currentDraft) return;
    await navigator.clipboard.writeText(
      `Subject: ${currentDraft.subject}\n\n${currentDraft.body}`,
    );
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16">
        <div className="rounded-[2rem] border border-border bg-card p-8 shadow-xl">
          <p className="text-muted-foreground">Loading leave preview...</p>
        </div>
      </div>
    );
  }

  if (!leave) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16">
        <div className="rounded-[2rem] border border-border bg-card p-8 shadow-xl">
          <h1 className="text-2xl font-semibold text-foreground">
            Leave preview unavailable
          </h1>
          <p className="mt-3 text-muted-foreground">
            No leave application was found for this preview link.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-16">
      <div className="rounded-[2rem] border border-border bg-card p-8 shadow-xl flex flex-wrap items-center justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.28em] text-blue-600">
            Final Preview
          </p>
          <h1 className="mt-3 text-4xl font-bold text-foreground">
            Saved Leave Drafts
          </h1>
          <p className="mt-3 text-muted-foreground">
            This preview shows the final edited draft exactly as it was preserved
            with the leave application.
          </p>
        </div>
        
        <div className={`rounded-[2rem] px-8 py-6 flex flex-col items-center gap-3 border shadow-lg animate-in fade-in zoom-in duration-500 ${
          leave.status === 'pending' ? 'bg-amber-500/10 border-amber-500/20 text-amber-600' :
          leave.status === 'approved' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600' :
          leave.status === 'on-hold' ? 'bg-blue-500/10 border-blue-500/20 text-blue-600' :
          'bg-red-500/10 border-red-500/20 text-red-600'
        }`}>
          {leave.status === 'pending' ? <Clock className="w-10 h-10 animate-spin-slow" /> :
           leave.status === 'approved' ? <CheckCircle2 className="w-10 h-10" /> :
           leave.status === 'on-hold' ? <AlertCircle className="w-10 h-10" /> :
           <XCircle className="w-10 h-10" />}
          <div className="text-center">
            <p className="text-[10px] font-bold uppercase tracking-widest opacity-70">Application Status</p>
            <p className="text-xl font-black uppercase tracking-tight">
              {leave.status === 'pending' ? 'Waiting for Approval' : leave.status}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.5fr]">
        <aside className="rounded-[2rem] border border-border bg-card p-6 shadow-xl">
          <h2 className="text-lg font-semibold text-foreground">
            Leave application summary
          </h2>
          <div className="mt-4 space-y-3 text-sm text-muted-foreground">
            <div className="rounded-xl bg-muted/50 px-4 py-3">
              Reason: {leave.reason}
            </div>
            <div className="rounded-xl bg-muted/50 px-4 py-3">
              Dates: {leave.fromDate} to {leave.toDate}
            </div>
            <div className="rounded-xl bg-muted/50 px-4 py-3">
              Days: {leave.numberOfDays}
            </div>
            <div className="rounded-xl bg-muted/50 px-4 py-3">
              Submitted: {new Date(leave.submittedAt).toLocaleString()}
            </div>
          </div>
        </aside>

        <div className="rounded-[2rem] border border-border bg-card p-6 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {recipients.map((recipient) => (
                <button
                  key={recipient}
                  type="button"
                  onClick={() => setActiveRecipient(recipient)}
                  className={`rounded-full px-4 py-2 text-sm font-medium ${
                    activeRecipient === recipient
                      ? 'bg-foreground text-background'
                      : 'bg-muted text-foreground'
                  }`}
                >
                  {recipient}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={copyCurrent}
              className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2 text-sm font-medium text-foreground transition hover:bg-muted"
            >
              <Copy className="h-4 w-4" />
              Copy draft
            </button>
          </div>

          {currentDraft ? (
            <div className="mt-6 space-y-4">
              <div className="rounded-2xl border border-border bg-background px-5 py-4">
                <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
                  Subject
                </p>
                <p className="mt-2 font-semibold text-foreground">
                  {currentDraft.subject}
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-background px-5 py-5">
                <p className="mb-3 flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-muted-foreground">
                  <Mail className="h-4 w-4" />
                  Final saved body
                </p>
                <pre className="whitespace-pre-wrap text-sm leading-7 text-foreground">
                  {currentDraft.body}
                </pre>
              </div>
            </div>
          ) : (
            <p className="mt-6 text-muted-foreground">
              No final draft was saved for this recipient.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default LeavePreviewPage;
