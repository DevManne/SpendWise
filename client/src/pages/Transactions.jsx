import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errorText } from '../services/api';
import Modal from '../components/common/Modal';
import TransactionForm from '../components/transactions/TransactionForm';
import { CATEGORIES, day, rupees } from '../utils/format';

const initial = { search: '', type: '', category: '', from: '', to: '', sort: '-date', page: 1 };
const categories = [...new Set([...CATEGORIES.expense, ...CATEGORIES.income])];

export default function Transactions() {
  const [filters, setFilters] = useState(initial);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);
  const [editing, setEditing] = useState(null); // null closed, {} new, item edit
  const [deleting, setDeleting] = useState(null);
  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const set = (name) => (e) => setFilters((f) => ({ ...f, [name]: e.target.value, page: 1 }));

  useEffect(() => {
    let stale = false;
    const timer = setTimeout(() => {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== ''));
      api.get('/transactions', { params })
        .then(({ data }) => {
          if (stale) return;
          setError('');
          if (!data.data.length && filters.page > 1) setFilters((f) => ({ ...f, page: f.page - 1 }));
          else setResult(data);
        })
        .catch((e) => { if (!stale) setError(errorText(e)); });
    }, 250);
    return () => { stale = true; clearTimeout(timer); };
  }, [filters, version]);

  async function remove(item) {
    setDeleting(null);
    setResult((r) => ({ ...r, data: r.data.filter((t) => t._id !== item._id) }));
    try { await api.delete(`/transactions/${item._id}`); }
    catch (e) { toast.error(`Could not delete “${item.title}”. ${errorText(e)}`); }
    reload(); // the server list is the source of truth, and restores the row on failure
  }

  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">Transactions</h1>
        <button className="btn btn-primary" onClick={() => setEditing({})}><Plus size={18} />Add transaction</button>
      </div>
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-3">
        <input className="field" aria-label="Search by title" placeholder="Search by title" value={filters.search} onChange={set('search')} />
        <select className="field" aria-label="Type" value={filters.type} onChange={set('type')}><option value="">All types</option><option value="income">Income</option><option value="expense">Expense</option></select>
        <select className="field" aria-label="Category" value={filters.category} onChange={set('category')}><option value="">All categories</option>{categories.map((c) => <option key={c}>{c}</option>)}</select>
        <label className="flex items-center gap-2">From<input className="field" type="date" value={filters.from} onChange={set('from')} /></label>
        <label className="flex items-center gap-2">To<input className="field" type="date" value={filters.to} onChange={set('to')} /></label>
        <select className="field" aria-label="Sort" value={filters.sort} onChange={set('sort')}><option value="-date">Newest first</option><option value="date">Oldest first</option><option value="-amount">Largest amount</option><option value="amount">Smallest amount</option></select>
      </div>
      {error && <p role="alert">{error} <button className="btn" onClick={reload}>Try again</button></p>}
      {!result && !error && [1, 2, 3, 4].map((n) => <div key={n} className="skeleton" />)}
      {result && !result.data.length && <p className="py-8 text-center">No transactions match. Add one, or clear your filters. <button className="btn" onClick={() => setFilters(initial)}>Clear filters</button></p>}
      <ul className="divide-y divide-slate-200 dark:divide-slate-800">
        {result?.data.map((t) => (
          <li key={t._id} className="flex items-center gap-3 py-3">
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{t.title}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">{t.category}, {t.paymentMethod}, {day(t.date)}</p>
            </div>
            <span className={t.type === 'income' ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}>{t.type === 'income' ? '+' : '−'}{rupees(t.amount)}</span>
            <button className="btn" aria-label={`Edit ${t.title}`} onClick={() => setEditing(t)}><Pencil size={16} /></button>
            <button className="btn" aria-label={`Delete ${t.title}`} onClick={() => setDeleting(t)}><Trash2 size={16} /></button>
          </li>
        ))}
      </ul>
      {result?.pagination.pages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button className="btn" disabled={filters.page <= 1} onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}>Previous</button>
          <span>Page {filters.page} of {result.pagination.pages}</span>
          <button className="btn" disabled={filters.page >= result.pagination.pages} onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}>Next</button>
        </div>
      )}
      {editing && (
        <Modal title={editing._id ? 'Edit transaction' : 'Add transaction'} onClose={() => setEditing(null)}>
          <TransactionForm item={editing._id ? editing : null} onCancel={() => setEditing(null)} onSaved={() => { setEditing(null); toast.success('Transaction saved'); reload(); }} />
        </Modal>
      )}
      {deleting && (
        <Modal title="Delete transaction?" onClose={() => setDeleting(null)}>
          <p className="mb-4">“{deleting.title}” will be removed permanently.</p>
          <div className="flex justify-end gap-2"><button className="btn" onClick={() => setDeleting(null)}>Cancel</button><button className="btn btn-danger" onClick={() => remove(deleting)}>Delete</button></div>
        </Modal>
      )}
    </div>
  );
}
