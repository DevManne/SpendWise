import { Bar, BarChart, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { rupees } from '../../utils/format';
const COLORS = ['#4f46e5', '#0891b2', '#16a34a', '#d97706', '#dc2626', '#9333ea', '#db2777', '#65a30d', '#64748b'];
const label = (r) => new Date(r.year, r.month - 1).toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
const tip = <Tooltip formatter={(v) => rupees(v)} contentStyle={{ color: '#0f172a' }} />;
const axis = { tick: { fill: '#64748b', fontSize: 12 } };

const Panel = ({ title, empty, children }) => (
  <section className="min-w-0 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
    <h2 className="mb-2 font-semibold">{title}</h2>
    {empty ? <p>No data for this period.</p> : <ResponsiveContainer width="100%" height={240}>{children}</ResponsiveContainer>}
  </section>
);

export function Trend({ rows, title, lines }) {
  const data = rows.map((r) => ({ ...r, name: label(r) }));
  const Chart = lines ? LineChart : BarChart;
  return (
    <Panel title={title} empty={rows.every((r) => !r.income && !r.expense)}>
      <Chart data={data}>
        <XAxis dataKey="name" {...axis} /><YAxis width={60} {...axis} />{tip}<Legend />
        {lines ? lines.map(([key, color]) => <Line key={key} dataKey={key} stroke={color} />)
          : [<Bar key="i" dataKey="income" fill="#16a34a" />, <Bar key="e" dataKey="expense" fill="#dc2626" />]}
      </Chart>
    </Panel>
  );
}
export function Categories({ rows }) {
  return (
    <Panel title="Spending by category" empty={!rows.length}>
      <PieChart>
        <Pie data={rows} dataKey="total" nameKey="category">{rows.map((r, i) => <Cell key={r.category} fill={COLORS[i % COLORS.length]} />)}</Pie>
        {tip}<Legend />
      </PieChart>
    </Panel>
  );
}
