import { useState } from 'react';
import api, { errorText } from '../../services/api';
import { CATEGORIES, PAYMENT_METHODS, today } from '../../utils/format';

const options = (list) => list.map((v) => <option key={v}>{v}</option>);

export default function TransactionForm({ item, onSaved, onCancel }) {
  const [type, setType] = useState(item?.type ?? 'expense');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    const body = Object.fromEntries(new FormData(e.target));
    if (!body.title.trim()) return setError('Title is required');
    if (!/^\d{1,9}(\.\d{1,2})?$/.test(body.amount) || Number(body.amount) <= 0) return setError('Amount must be positive with up to 2 decimals');
    setBusy(true); setError('');
    try {
      await (item ? api.put(`/transactions/${item._id}`, body) : api.post('/transactions', body));
      onSaved();
    } catch (err) { setError(errorText(err)); setBusy(false); }
  }
  return (
    <form onSubmit={submit} noValidate className="grid grid-cols-2 gap-3">
      <label className="col-span-2">Title<input className="field" name="title" maxLength={100} defaultValue={item?.title} /></label>
      <label>Amount (₹)<input className="field" name="amount" inputMode="decimal" defaultValue={item?.amount} /></label>
      <label>Date<input className="field" name="date" type="date" defaultValue={item?.date.slice(0, 10) ?? today()} /></label>
      <label>Type<select className="field" name="type" value={type} onChange={(e) => setType(e.target.value)}><option value="expense">Expense</option><option value="income">Income</option></select></label>
      <label>Category<select className="field" name="category" key={type} defaultValue={item?.category}>{options(CATEGORIES[type])}</select></label>
      <label className="col-span-2">Payment method<select className="field" name="paymentMethod" defaultValue={item?.paymentMethod ?? 'UPI'}>{options(PAYMENT_METHODS)}</select></label>
      <label className="col-span-2">Description<textarea className="field" name="description" maxLength={500} defaultValue={item?.description} /></label>
      {error && <p role="alert" className="col-span-2 text-red-700 dark:text-red-400">{error}</p>}
      <button type="button" className="btn" onClick={onCancel}>Cancel</button>
      <button className="btn btn-primary" aria-busy={busy}>{busy ? 'Saving…' : 'Save transaction'}</button>
    </form>
  );
}
