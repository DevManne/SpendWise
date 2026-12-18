import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Dashboard from '../pages/Dashboard';
import BudgetBar from '../components/dashboard/BudgetBar';
import api from '../services/api';

globalThis.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('dashboard and budgets', () => {
  it('shows the figures returned by the API', async () => {
    const row = { year: 2026, month: 12, income: 1000, expense: 250, savings: 750 };
    vi.spyOn(api, 'get').mockResolvedValue({ data: { data: { totalIncome: 1000, totalExpenses: 250, balance: 750, transactionCount: 2, budget: null, summary: row, trend: [row], categories: [], recent: [] } } });
    render(<MemoryRouter><Dashboard /></MemoryRouter>);
    expect(await screen.findByText('Available balance')).toBeTruthy();
    expect(screen.getAllByText('₹750.00')).toHaveLength(2);
  });
  it('warns when a budget is exceeded', () => {
    render(<BudgetBar label="Food" amount={100} spent={120} remaining={-20} percentUsed={120} status="exceeded" month={1} year={2026} />);
    expect(screen.getByText(/Over budget.*₹20\.00 over/)).toBeTruthy();
  });
});
