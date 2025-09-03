// src/app/debts/page.tsx
'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  listDebts,
  getSummary,
  payDebt,
  exportDebts,
  type DebtDto,
  type DebtStatus
} from '@/lib/api';
import { useAuth } from '@/store/auth';
import { useI18n } from '@/lib/i18n';

type SortKey = 'dueAsc' | 'dueDesc' | 'amountAsc' | 'amountDesc';
type StatusFilter = '' | '0' | '1'; // ''=all, '0'=pending, '1'=paid

// Utilidad para descargar ficheros (Blob o string)
function downloadFile(filename: string, data: Blob | string, mime = 'application/octet-stream') {
  const blob = data instanceof Blob ? data : new Blob([data], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function DebtsListPage() {
  const { t } = useI18n();
  const { user } = useAuth();

  const [items, setItems] = React.useState<DebtDto[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string>();

  // filtros
  const [status, setStatus] = React.useState<StatusFilter>(''); // '' todas
  const [q, setQ] = React.useState('');
  const [minAmount, setMinAmount] = React.useState('');
  const [maxAmount, setMaxAmount] = React.useState('');
  const [sort, setSort] = React.useState<SortKey>('dueAsc');

  // resumen
  const [sum, setSum] = React.useState<{ totalPaid: number; pendingBalance: number } | null>(null);

  // pagar (estado por tarjeta)
  const [paying, setPaying] = React.useState<Set<number>>(new Set());

  // exportación
  const [exporting, setExporting] = React.useState(false);
  const [exportErr, setExportErr] = React.useState<string | null>(null);

  const fetchAll = React.useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(undefined);
    try {
      const [list, summary] = await Promise.all([
        listDebts(user.userId, status === '' ? undefined : (Number(status) as DebtStatus)),
        getSummary(user.userId),
      ]);
      setItems(list);
      setSum(summary);
    } catch {
      setError('Failed to load debts');
    } finally {
      setLoading(false);
    }
  }, [user, status]);

  React.useEffect(() => { fetchAll(); }, [fetchAll]);

  const filtered = React.useMemo(() => {
    let arr = items.slice();

    if (q.trim()) {
      const needle = q.trim().toLowerCase();
      arr = arr.filter(d =>
        (d.title ?? '').toLowerCase().includes(needle) ||
        (d.description ?? '').toLowerCase().includes(needle)
      );
    }
    const min = parseFloat(minAmount);
    const max = parseFloat(maxAmount);
    if (!Number.isNaN(min)) arr = arr.filter(d => d.amount >= min);
    if (!Number.isNaN(max)) arr = arr.filter(d => d.amount <= max);

    arr.sort((a, b) => {
      switch (sort) {
        case 'dueAsc':     return +new Date(a.dueDate) - +new Date(b.dueDate);
        case 'dueDesc':    return +new Date(b.dueDate) - +new Date(a.dueDate);
        case 'amountAsc':  return a.amount - b.amount;
        case 'amountDesc': return b.amount - a.amount;
      }
    });

    return arr;
  }, [items, q, minAmount, maxAmount, sort]);

  async function onPay(d: DebtDto) {
    if (!confirm(t('confirmPay') ?? 'Mark as paid?')) return;
    setPaying(s => new Set(s).add(d.id));

    const prev = items;
    const optimistic = prev.map(x =>
      x.id === d.id ? { ...x, status: 1 as DebtStatus, amount: 0 } : x
    );
    setItems(optimistic);

    try {
      await payDebt(d.id);
      if (user) {
        const s = await getSummary(user.userId);
        setSum(s);
      }
    } catch {
      // rollback
      setItems(prev);
      alert(t('errorPay') ?? 'Error paying debt');
    } finally {
      setPaying(s => {
        const n = new Set(s);
        n.delete(d.id);
        return n;
      });
    }
  }

  async function handleExport(fmt: 'csv' | 'json') {
    if (!user) return;
    setExportErr(null);
    setExporting(true);
    try {
      const data = await exportDebts(
        user.userId,
        status === '' ? undefined : (Number(status) as DebtStatus),
        fmt
      );
      const stamp = new Date().toISOString().slice(0,19).replace(/[:T]/g,'-');
      if (fmt === 'csv') {
        downloadFile(`debts_${user.userId}_${stamp}.csv`, data as Blob, 'text/csv');
      } else {
        downloadFile(`debts_${user.userId}_${stamp}.json`, data as string, 'application/json');
      }
    } catch (e: any) {
      setExportErr(e?.message || t('exportError') || 'Error exporting file');
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="page">
      {/* Encabezado + resumen + acción nueva */}
      <div className="page-header">
        <h1 className="page-title">{t('debts')}</h1>
        {sum && (
          <div className="row gap">
            <div className="chip">{t('totalPaid')}: <b>{fmtCurrency(sum.totalPaid)}</b></div>
            <div className="chip">{t('pendingBalance')}: <b>{fmtCurrency(sum.pendingBalance)}</b></div>
          </div>
        )}
        <div className="actions">
          <Link className="btn" href="/debts/new">{t('create')}</Link>
        </div>
      </div>

      {/* Panel de filtros + export */}
      <div className="panel neo">
        <div className="filters">
          <div className="field">
            <label className="label">{t('filters')}</label>
            <input
              className="input"
              placeholder={t('search') ?? 'Search...'}
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>

          <div className="row gap">
            <div className="field">
              <label className="label">{t('status')}</label>
              <select
                className="select"
                value={status}
                onChange={(e) => setStatus(e.target.value as StatusFilter)}
              >
                <option value="">{t('all') ?? 'All'}</option>
                <option value="0">{t('pending')}</option>
                <option value="1">{t('paid')}</option>
              </select>
            </div>

            <div className="field">
              <label className="label">{t('amount')}</label>
              <div className="row gap">
                <input
                  className="input" type="number" step="0.01"
                  placeholder={t('min') ?? 'Min'}
                  value={minAmount} onChange={(e) => setMinAmount(e.target.value)}
                />
                <input
                  className="input" type="number" step="0.01"
                  placeholder={t('max') ?? 'Max'}
                  value={maxAmount} onChange={(e) => setMaxAmount(e.target.value)}
                />
              </div>
            </div>

            <div className="field">
              <label className="label">{t('sort') ?? 'Sort'}</label>
              <select
                className="select"
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
              >
                <option value="dueAsc">{t('dueDate')} ↑</option>
                <option value="dueDesc">{t('dueDate')} ↓</option>
                <option value="amountAsc">{t('amount')} ↑</option>
                <option value="amountDesc">{t('amount')} ↓</option>
              </select>
            </div>

            <div className="field" style={{ alignSelf: 'end' }}>
              <button className="btn" onClick={fetchAll}>{t('reload') ?? 'Reload'}</button>
            </div>

            {/* Exportación */}
            <div className="field" style={{ alignSelf: 'end', marginLeft: 'auto' }}>
              <div className="row gap">
                <button
                  className="btn neo-primary"
                  onClick={() => handleExport('csv')}
                  disabled={exporting}
                >
                  {exporting ? (t('downloading') ?? 'Downloading…') : (t('exportCsv') ?? 'CSV')}
                </button>
                <button
                  className="btn"
                  onClick={() => handleExport('json')}
                  disabled={exporting}
                >
                  {exporting ? (t('downloading') ?? 'Downloading…') : (t('exportJson') ?? 'JSON')}
                </button>
              </div>
              {exportErr && <div className="alert-error mt-2" role="alert">{exportErr}</div>}
            </div>
          </div>
        </div>
      </div>

      {/* Resultados */}
      {loading ? (
        <div className="panel neo">{t('loading') ?? 'Loading…'}</div>
      ) : error ? (
        <div className="panel neo error">{error}</div>
      ) : filtered.length === 0 ? (
        <div className="panel neo muted">{t('noResults') ?? 'No results.'}</div>
      ) : (
        <div className="grid">
          {filtered.map(d => {
            const isPaying = paying.has(d.id);
            return (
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
                    <div className="info-value">{fmtCurrency(d.amount)}</div>
                  </div>
                  <div className="info-item">
                    <div className="info-label">{t('dueDate')}</div>
                    <div className="info-value">{fmtDate(d.dueDate)}</div>
                  </div>
                </div>

                <footer className="debt-footer">
                  <Link className="btn" href={`/debts/${d.id}`}>{t('details') ?? 'Details'}</Link>
                  {d.status === 0 && d.amount > 0 && (
                    <button
                      className="btn-success"
                      disabled={isPaying}
                      onClick={() => onPay(d)}
                      title={t('markAsPaid') ?? 'Mark as paid'}
                    >
                      {isPaying ? (t('processing') ?? 'Processing…') : (t('markAsPaid') ?? 'Mark as paid')}
                    </button>
                  )}
                </footer>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

function fmtCurrency(n: number) {
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(n);
  } catch {
    return `$${n.toFixed(2)}`;
  }
}
function fmtDate(iso: string) {
  const d = new Date(iso);
  return isNaN(d.getTime()) ? iso : d.toLocaleDateString();
}
