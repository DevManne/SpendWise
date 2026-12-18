import { useState } from 'react';
import useApi from '../hooks/useApi';
import Status from '../components/common/Status';
import { Categories, Trend } from '../components/dashboard/Charts';
import { day, rupees, today } from '../utils/format';

export default function Analytics() {
  const [months, setMonths] = useState('6');
  const [from, setFrom] = useState(`${today().slice(0, 7)}-01`);
  const [to, setTo] = useState(today());
  const now = new Date();
  const monthly = useApi('/analytics/monthly', { months, month: now.getMonth() + 1, year: now.getFullYear() });
  const categories = useApi('/analytics/categories', { from, to });
  const history = useApi('/transactions', { from, to, limit: 100 });
  return (
    <div className="grid gap-4">
      <h1 className="text-2xl font-semibold">Analytics</h1>
      <label>Trend length<select className="field" value={months} onChange={(e) => setMonths(e.target.value)}><option value="6">Last 6 months</option><option value="12">Last 12 months</option><option value="24">Last 24 months</option></select></label>
      {!monthly.data ? <Status {...monthly} /> : <>
        <Trend title="Monthly income and expenses" rows={monthly.data} />
        <Trend title="Savings trend" rows={monthly.data} lines={[['savings', '#4f46e5']]} />
      </>}
      <div className="flex flex-wrap gap-2">
        <label>From<input className="field" type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
        <label>To<input className="field" type="date" value={to} onChange={(e) => setTo(e.target.value)} /></label>
      </div>
      {!categories.data ? <Status {...categories} /> : <Categories rows={categories.data} />}
      <section>
        <h2 className="font-semibold">Transaction history (latest 100 in range)</h2>
        {!history.data ? <Status {...history} /> : !history.data.length ? <p>No transactions in this range.</p> : history.data.map((t) => (
          <p key={t._id} className="flex justify-between gap-2 py-2"><span className="truncate">{t.title}, {t.category}, {day(t.date)}</span><span>{t.type === 'income' ? '+' : '−'}{rupees(t.amount)}</span></p>
        ))}
      </section>
    </div>
  );
}
