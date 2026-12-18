import { useState } from 'react';
import toast from 'react-hot-toast';
import api, { errorText } from '../services/api';
import useApi from '../hooks/useApi';
import Status from '../components/common/Status';
import Modal from '../components/common/Modal';
import BudgetBar from '../components/dashboard/BudgetBar';
import { CATEGORIES, today } from '../utils/format';

export default function Budgets() {
  const [period, setPeriod] = useState(today().slice(0, 7));
  const [year, month] = period.split('-').map(Number);
  const { data, error, reload } = useApi('/budgets', { month, year });
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(null);

  async function save(e) {
    e.preventDefault();
    if (busy) return;
    const body = { ...Object.fromEntries(new FormData(e.target)), month, year };
    setBusy(true);
    try {
      await (editing._id ? api.put(`/budgets/${editing._id}`, body) : api.post('/budgets', body));
      setEditing(null); toast.success('Budget saved'); reload();
    } catch (err) { toast.error(errorText(err)); }
    setBusy(false);
  }
  async function remove(item) {
    setConfirming(null);
    try { await api.delete(`/budgets/${item._id}`); toast.success('Budget deleted'); }
    catch (err) { toast.error(errorText(err)); }
    reload();
  }
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">Budgets</h1>
        <input className="field w-auto!" type="month" aria-label="Month" value={period} onChange={(e) => e.target.value && setPeriod(e.target.value)} />
        <button className="btn btn-primary" onClick={() => setEditing({})}>Add budget</button>
      </div>
      {!data ? <Status error={error} reload={reload} /> : !data.items.length ? <p>No budgets for this month. Add one to track your spending.</p> : data.items.map((b) => (
        <section key={b._id} className="grid gap-2 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
          <BudgetBar label={b.category} {...b} />
          <div className="flex gap-2"><button className="btn" onClick={() => setEditing(b)}>Edit</button><button className="btn" onClick={() => setConfirming(b)}>Delete</button></div>
        </section>
      ))}
      {editing && (
        <Modal title={editing._id ? 'Edit budget' : 'Add budget'} onClose={() => setEditing(null)}>
          <form onSubmit={save} className="grid gap-3">
            <label>Category<select className="field" name="category" defaultValue={editing.category ?? 'Overall'}>{['Overall', ...CATEGORIES.expense].map((c) => <option key={c}>{c}</option>)}</select></label>
            <label>Limit (₹)<input className="field" name="amount" type="number" min="0.01" max="999999999" step="0.01" required defaultValue={editing.amount} /></label>
            <button className="btn btn-primary" aria-busy={busy}>{busy ? 'Saving…' : 'Save budget'}</button>
            <button type="button" className="btn" onClick={() => setEditing(null)}>Cancel</button>
          </form>
        </Modal>
      )}
      {confirming && (
        <Modal title={`Delete the ${confirming.category} budget?`} onClose={() => setConfirming(null)}>
          <div className="flex justify-end gap-2"><button className="btn" onClick={() => setConfirming(null)}>Cancel</button><button className="btn btn-danger" onClick={() => remove(confirming)}>Delete</button></div>
        </Modal>
      )}
    </div>
  );
}
