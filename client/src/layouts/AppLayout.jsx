import { useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { ArrowLeftRight, ChartColumn, LayoutDashboard, LogOut, Moon, Sun, Target, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { errorText } from '../services/api';

const links = [['/dashboard', 'Dashboard', LayoutDashboard], ['/transactions', 'Transactions', ArrowLeftRight], ['/budgets', 'Budgets', Target], ['/analytics', 'Analytics', ChartColumn], ['/profile', 'Profile', User]];
const savedTheme = () => { try { return localStorage.getItem('theme') === 'dark'; } catch { return false; } };

export default function AppLayout() {
  const { user, logout } = useAuth();
  const [dark, setDark] = useState(savedTheme);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch { /* storage unavailable */ }
  }, [dark]);
  return (
    <div className="min-h-screen md:grid md:grid-cols-[14rem_1fr]">
      <aside className="flex flex-wrap items-center gap-3 border-b border-slate-200 p-4 md:flex-col md:flex-nowrap md:items-stretch md:border-r md:border-b-0 dark:border-slate-800">
        <span className="text-xl font-semibold text-indigo-700 dark:text-indigo-400">SpendWise</span>
        <nav className="order-last flex basis-full justify-between gap-1 md:order-none md:flex-1 md:basis-auto md:flex-col md:justify-start">
          {links.map(([to, name, Icon]) => (
            <NavLink key={to} to={to} aria-label={name} className={({ isActive }) => `btn border-0 md:justify-start ${isActive ? 'bg-indigo-100 dark:bg-indigo-950' : ''}`}>
              <Icon size={18} /><span className="hidden sm:inline">{name}</span>
            </NavLink>
          ))}
        </nav>
        <span className="ml-auto md:ml-0 md:block md:truncate"><span className="hidden md:inline">{user.name}</span></span>
        <button className="btn" onClick={() => setDark(!dark)} aria-label={dark ? 'Use light mode' : 'Use dark mode'}>{dark ? <Sun size={18} /> : <Moon size={18} />}</button>
        <button className="btn" onClick={() => logout().catch((e) => toast.error(errorText(e)))} aria-label="Log out"><LogOut size={18} /></button>
      </aside>
      <main className="mx-auto w-full max-w-5xl p-4 md:p-8"><Outlet /></main>
    </div>
  );
}
