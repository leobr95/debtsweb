'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useI18n } from '@/lib/i18n';
import ThemeToggle from '@/components/ThemeToggle';
import LangToggle from '@/components/LangToggle';
import { useAuth } from '@/store/auth';
import { Wallet, PlusCircle, BarChart2, LogIn, UserPlus, LogOut, User as UserIcon } from 'lucide-react';

type Item = { href: string; label: string; icon: React.ComponentType<any> };

function useIsHydrated() {
  const [hydrated, setHydrated] = React.useState(false);
  React.useEffect(() => setHydrated(true), []);
  return hydrated;
}

const CURRENT_YEAR = new Date().getFullYear(); 

export default function Sidebar() {
  const path = usePathname();
  const router = useRouter();
  const { t } = useI18n();
  const hydrated = useIsHydrated();

  const { token, user, initFromStorage, loadMe, logout } = useAuth();

  React.useEffect(() => {
    initFromStorage();
  }, [initFromStorage]);

  React.useEffect(() => {
    if (!token) return;
    loadMe().catch(() => {
      logout();
      router.replace('/login');
    });
  }, [token, loadMe, logout, router]);

  const isAuthed = hydrated && Boolean(token);

  const NAV: Item[] = [
    { href: '/debts',         label: t('debts'),     icon: Wallet },
    { href: '/debts/new',     label: t('create'),    icon: PlusCircle },
    { href: '/debts/summary', label: t('totalPaid'), icon: BarChart2 },
  ];

  const AUTH: Item[] = [
    { href: '/login',    label: t('login'),    icon: LogIn },
    { href: '/register', label: t('register'), icon: UserPlus },
  ];

  const handleLogout = () => {
    logout();
    router.replace('/login');
  };

  return (
    <aside className="sidebar">
      <div className="card neo fill">
        <div className="side-header">
          <div className="brand-mark" aria-hidden />
          <div className="brand-name">DebtSoft</div>
          <div className="ml-auto row gap-8">
            <LangToggle />
            <ThemeToggle />
          </div>
        </div>

        {isAuthed && (
          <div className="user-chip" title={user?.email || ''}>
            <UserIcon size={18} className="nav-icon" />
            <span className="nav-text">
              {user?.fullName || user?.email}
            </span>
          </div>
        )}

        <nav className="side-nav">
          <ul className="nav-list">
            {NAV.map(({ href, label, icon: Icon }) => {
              const active = hydrated && (path === href || path.startsWith(href + '/'));
              return (
                <li key={href}>
                  <Link
                    href={href}
                    prefetch={false}
                    className={`nav-item ${active ? 'active' : ''}`}
                    aria-current={active ? 'page' : undefined}
                  >
                    <Icon size={18} className="nav-icon" />
                    <span className="nav-text">{label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="divider" />

          {!isAuthed ? (
            <ul className="nav-list">
              {AUTH.map(({ href, label, icon: Icon }) => {
                const active = hydrated && path === href;
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      prefetch={false}
                      className={`nav-item ${active ? 'active' : ''}`}
                      aria-current={active ? 'page' : undefined}
                    >
                      <Icon size={18} className="nav-icon" />
                      <span className="nav-text">{label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <ul className="nav-list">
              <li>
                <button
                  type="button"
                  className="nav-item btn"
                  onClick={handleLogout}
                >
                  <LogOut size={18} className="nav-icon" />
                  <span className="nav-text">{t('logout') ?? 'Logout'}</span>
                </button>
              </li>
            </ul>
          )}
        </nav>

        <div className="side-footer">© {CURRENT_YEAR} DebtSoft</div>
      </div>
    </aside>
  );
}
