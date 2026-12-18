import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';
import Transactions from '../pages/Transactions';
import TransactionForm from '../components/transactions/TransactionForm';
import { AuthProvider } from '../context/AuthContext';
import api from '../services/api';

beforeAll(() => { HTMLDialogElement.prototype.showModal = function () { this.open = true; }; });
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('frontend', () => {
  it('sends a signed-out visitor to the login page', async () => {
    vi.spyOn(api, 'get').mockRejectedValue({ response: { status: 401 } });
    render(<MemoryRouter initialEntries={['/transactions']}><AuthProvider><App /></AuthProvider></MemoryRouter>);
    expect(await screen.findByRole('heading', { name: 'Log in to SpendWise' })).toBeTruthy();
  });
  it('does not submit an invalid amount', () => {
    const post = vi.spyOn(api, 'post');
    render(<TransactionForm />);
    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'Tea' } });
    fireEvent.change(screen.getByLabelText('Amount (₹)'), { target: { value: '-4' } });
    fireEvent.click(screen.getByText('Save transaction'));
    expect(screen.getByRole('alert').textContent).toMatch(/positive/);
    expect(post).not.toHaveBeenCalled();
  });
  it('restores a row when deleting fails', async () => {
    const item = { _id: '1', title: 'Rent', amount: 500, type: 'expense', category: 'Bills', paymentMethod: 'UPI', date: '2026-12-01' };
    vi.spyOn(api, 'get').mockResolvedValue({ data: { data: [item], pagination: { pages: 1 } } });
    let fail;
    vi.spyOn(api, 'delete').mockReturnValue(new Promise((_, reject) => { fail = reject; }));
    render(<Transactions />);
    fireEvent.click(await screen.findByLabelText('Delete Rent'));
    fireEvent.click(screen.getByText('Delete', { selector: 'button' }));
    expect(screen.queryByText('Rent')).toBeNull();
    fail({});
    await waitFor(() => expect(screen.getByText('Rent')).toBeTruthy());
  });
});
