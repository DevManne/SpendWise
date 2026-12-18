import { Link } from 'react-router-dom';
import useApi from '../hooks/useApi';
import Status from '../components/common/Status';
import BudgetBar from '../components/dashboard/BudgetBar';
import { Categories, Trend } from '../components/dashboard/Charts';
import { day, rupees } from '../utils/format';

export default function Dashboard() {
  const month = new Date().getMonth() + 1;
  const year = new Date().getFullYear();
  const { data, error, reload } = useApi('/analytics/dashboard', { month, year });
  if (!data) return <Status error={error} reload={reload} />;
  const { summary } = data;
  const cards = [
    ['Available balance', rupees(data.balance)], ['Total income', rupees(data.totalIncome)],
    ['Total expenses', rupees(data.totalExpenses)], ['Savings this month', rupees(summary.savings)],
    ['Transactions', data.transactionCount], ['Budget used', data.budget ? `${data.budget.percentUsed}%` : 'No budget set'],
  ];
  return (
    <div className="grid gap-4">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {cards.map(([name, value]) => <div key={name} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"><dt className="text-sm text-slate-500">{name}</dt><dd className="text-xl font-semibold break-words">{value}</dd></div>)}
      </dl>
      <p>This month: {rupees(summary.income)} came in and {rupees(summary.expense)} went out.</p>
      {data.budget ? <BudgetBar label="Monthly budget" {...data.budget} month={month} year={year} /> : <Link className="underline" to="/budgets">Set a monthly budget</Link>}
      <div className="grid gap-4 lg:grid-cols-2">
        <Trend title="Income and expenses" rows={data.trend} />
        <Trend title="Monthly spending" rows={data.trend} lines={[['expense', '#dc2626']]} />
        <Categories rows={data.categories} />
        <section>
          <h2 className="font-semibold">Recent transactions</h2>
          {!data.recent.length && <p>Nothing yet. <Link className="underline" to="/transactions">Add your first transaction</Link></p>}
          {data.recent.map((t) => <p key={t._id} className="flex justify-between gap-2 py-2"><span className="truncate">{t.title}, {day(t.date)}</span><span>{t.type === 'income' ? '+' : '−'}{rupees(t.amount)}</span></p>)}
        </section>
      </div>
    </div>
  );
}
