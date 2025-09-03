'use client';

import * as React from 'react';
import AuthGuard from '@/components/AuthGuard';
import { useAuth } from '@/store/auth';
import { useI18n } from '@/lib/i18n';
import { listDebts } from '@/lib/api';
import DebtChart from '@/components/DebtChart';

type Debt = {
  id: number;
  userId: string;
  title: string;
  description?: string;
  amount: number;
  dueDate: string; // ISO
  status: 0 | 1;   // 0: Pending, 1: Paid
};

type SortKey = 'dueAsc' | 'dueDesc' | 'amountAsc' | 'amountDesc';
type StatusFilter = 'all' | 'pending' | 'paid';

export default function DebtsPage(){
  const { t } = useI18n();
  const { user } = useAuth();

  const [debts, setDebts] = React.useState<Debt[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | undefined>();

  // filtros
  const [q, setQ] = React.useState('');
  const [status, setStatus] = React.useState<StatusFilter>('all');
  const [minAmount, setMinAmount] = React.useState<string>('');
  const [maxAmount, setMaxAmount] = React.useState<string>('');
  const [sort, setSort] = React.useState<SortKey>('dueAsc');
  const [chartMode, setChartMode] = React.useState<'count' | 'amount'>('count');

  React.useEffect(() => {
    if (!user) return;
    setLoading(true);
    setError(undefined);
    listDebts(user.userId)
      .then(setDebts)
      .catch(()=> setError('Failed to load debts'))
      .finally(()=> setLoading(false));
  }, [user]);

  const filtered = React.useMemo(() => {
    let arr = debts.slice();

    // estado
    if (status !== 'all') {
      const want = status === 'pending' ? 0 : 1;
      arr = arr.filter(d => d.status === want);
    }
    // búsqueda en título/desc
    if (q.trim()) {
      const needle = q.trim().toLowerCase();
      arr = arr.filter(d =>
        (d.title || '').toLowerCase().includes(needle) ||
        (d.description || '').toLowerCase().includes(needle)
      );
    }
    // rango de monto
    const min = parseFloat(minAmount);
    const max = parseFloat(maxAmount);
    if (!Number.isNaN(min)) arr = arr.filter(d => d.amount >= min);
    if (!Number.isNaN(max)) arr = arr.filter(d => d.amount <= max);

    // orden
    arr.sort((a,b)=>{
      switch (sort) {
        case 'dueAsc':   return +new Date(a.dueDate) - +new Date(b.dueDate);
        case 'dueDesc':  return +new Date(b.dueDate) - +new Date(a.dueDate);
        case 'amountAsc': return a.amount - b.amount;
        case 'amountDesc':return b.amount - a.amount;
      }
    });

    return arr;
  }, [debts, q, status, minAmount, maxAmount, sort]);

  const { pendingCount, paidCount, pendingSum, paidSum } = React.useMemo(()=>{
    let pC=0, pS=0, dC=0, dS=0;
    for (const d of debts) {
      if (d.status === 0) { pC++; pS += d.amount; }
      else { dC++; dS += d.amount; }
    }
    return { pendingCount: pC, paidCount: dC, pendingSum: pS, paidSum: dS };
  }, [debts]);

  return (
    <AuthGuard>
      <div className="page">
        <div className="page-header">
          <h1 className="page-title">{t('debts')}</h1>
          <div className="actions">
            <a className="btn" href="/debts/new">{t('create')}</a>
          </div>
        </div>

        <div className="panel neo">
          <div className="filters">
            <div className="field">
              <label className="label">{t('filters')}</label>
              <input
                className="input"
                placeholder={t('search') ?? 'Search...'}
                value={q}
                onChange={e=> setQ(e.target.value)}
              />
            </div>

            <div className="row gap">
              <div className="field">
                <label className="label">{t('status')}</label>
                <select
                  className="select"
                  value={status}
                  onChange={e=> setStatus(e.target.value as StatusFilter)}
                >
                  <option value="all">{t('all') ?? 'All'}</option>
                  <option value="pending">{t('pending')}</option>
                  <option value="paid">{t('paid')}</option>
                </select>
              </div>

              <div className="field">
                <label className="label">{t('amount')}</label>
                <div className="row gap">
                  <input
                    className="input"
                    type="number" step="0.01" placeholder={t('min') ?? 'Min'}
                    value={minAmount} onChange={e=> setMinAmount(e.target.value)}
                  />
                  <input
                    className="input"
                    type="number" step="0.01" placeholder={t('max') ?? 'Max'}
                    value={maxAmount} onChange={e=> setMaxAmount(e.target.value)}
                  />
                </div>
              </div>

              <div className="field">
                <label className="label">{t('sort') ?? 'Sort'}</label>
                <select
                  className="select"
                  value={sort}
                  onChange={e => setSort(e.target.value as SortKey)}
                >
                  <option value="dueAsc">{t('dueDate')} ↑</option>
                  <option value="dueDesc">{t('dueDate')} ↓</option>
                  <option value="amountAsc">{t('amount')} ↑</option>
                  <option value="amountDesc">{t('amount')} ↓</option>
                </select>
              </div>
            </div>
          </div>

          <div className="chart-wrap">
            <div className="chart-header">
              <div className="chip">{t('pending')}: {chartMode==='count' ? pendingCount : formatAmount(pendingSum)}</div>
              <div className="chip">{t('paid')}: {chartMode==='count' ? paidCount : formatAmount(paidSum)}</div>
              <div className="chip switch">
                <button
                  className={`chip-btn ${chartMode==='count' ? 'active' : ''}`}
                  onClick={()=> setChartMode('count')}
                >
                  {t('count') ?? 'Count'}
                </button>
                <button
                  className={`chip-btn ${chartMode==='amount' ? 'active' : ''}`}
                  onClick={()=> setChartMode('amount')}
                >
                  {t('amount')}
                </button>
              </div>
            </div>
            <DebtChart
              pending={chartMode==='count' ? pendingCount : pendingSum}
              paid={chartMode==='count' ? paidCount : paidSum}
              labelPending={t('pending')}
              labelPaid={t('paid')}
            />
          </div>
        </div>

        <div className="grid">
          {loading && <div className="muted">{t('loading') ?? 'Loading...'}</div>}
          {error && <div className="error">{error}</div>}
          {!loading && !error && filtered.length === 0 && (
            <div className="muted">{t('noResults') ?? 'No results'}</div>
          )}

          {filtered.map(d => (
            <article key={d.id} className="card debt neo">
              <header className="debt-header">
                <h3 className="debt-title">{d.title}</h3>
                <span className={`badge ${d.status === 0 ? 'warn' : 'ok'}`}>
                  {d.status === 0 ? t('pending') : t('paid')}
                </span>
              </header>
              {d.description && <p className="debt-desc">{d.description}</p>}

              <div className="debt-info">
                <div className="info-item">
                  <div className="info-label">{t('amount')}</div>
                  <div className="info-value">{formatAmount(d.amount)}</div>
                </div>
                <div className="info-item">
                  <div className="info-label">{t('dueDate')}</div>
                  <div className="info-value">{formatDate(d.dueDate)}</div>
                </div>
              </div>

              <footer className="debt-footer">
                <a className="btn" href={`/debts/${d.id}`}>{t('details') ?? 'Details'}</a>
              </footer>
            </article>
          ))}
        </div>
      </div>
    </AuthGuard>
  );
}

function formatAmount(n: number){
  try {
    return new Intl.NumberFormat(undefined, { style:'currency', currency: 'USD' }).format(n);
  } catch {
    return `$${n.toFixed(2)}`;
  }
}
function formatDate(iso: string){
  const d = new Date(iso);
  return isNaN(d.getTime()) ? iso : d.toLocaleDateString();
}
