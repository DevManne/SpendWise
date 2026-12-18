import { rupees } from '../../utils/format';
const tone = { ok: 'bg-indigo-600', warning: 'bg-amber-500', exceeded: 'bg-red-600' };
const note = { ok: 'On budget', warning: 'Close to the limit', exceeded: 'Over budget' };

// pace: share of the month already gone, shown only for the current month.
export default function BudgetBar({ label, amount, spent, remaining, percentUsed, status, month, year }) {
  const now = new Date();
  const current = month === now.getMonth() + 1 && year === now.getFullYear();
  const pace = current ? (now.getDate() / new Date(year, month, 0).getDate()) * 100 : null;
  return (
    <div className="grid gap-1">
      <div className="flex justify-between gap-2"><strong>{label}</strong><span>{rupees(spent)} of {rupees(amount)}</span></div>
      <div className="relative h-3 rounded-full bg-slate-200 dark:bg-slate-800" role="progressbar" aria-label={label} aria-valuenow={percentUsed} aria-valuemin={0} aria-valuemax={100}>
        <div className={`h-full rounded-full ${tone[status]}`} style={{ width: `${Math.min(percentUsed, 100)}%` }} />
        {pace !== null && <span title="Where an even spending pace would be today" className="absolute -top-1 h-5 w-0.5 bg-slate-900 dark:bg-white" style={{ left: `${pace}%` }} />}
      </div>
      <p className="text-sm">{note[status]}: {percentUsed}% used, {rupees(Math.abs(remaining))} {remaining < 0 ? 'over' : 'left'}</p>
    </div>
  );
}
