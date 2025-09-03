'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { useI18n } from '@/lib/i18n';
import { useAuth } from '@/store/auth';
import { createDebt } from '@/lib/api';
import { useRouter } from 'next/navigation';

type Form = {
  title: string;
  description?: string;
  amount: number;
  dueDate: string; // yyyy-MM-dd
};

export default function NewDebtPage() {
  const { t } = useI18n();
  const { user, initFromStorage } = useAuth();
  const { register, handleSubmit, reset } = useForm<Form>();
  const router = useRouter();
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    initFromStorage?.();
  }, [initFromStorage]);

  React.useEffect(() => {
    if (user === null) {
      const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
      if (!token) router.replace('/login?redirectTo=/debts/new');
    }
  }, [user, router]);

  const onSubmit = async (f: Form) => {
    if (!user) {
      router.replace('/login?redirectTo=/debts/new');
      return;
    }
    try {
      setSubmitting(true);
      setError(null);

      const payload = {
        userId: user.userId,
        title: f.title,
        description: f.description,
        amount: Number(f.amount),
        dueDate: new Date(f.dueDate).toISOString(),
      };

      await createDebt(payload);
      reset();
      router.replace('/debts');
    } catch (e: any) {
      setError(
        e?.response?.data?.errors?.[0] ||
        e?.message ||
        'Error creating debt'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page">
      <div className="panel neo panel-header">
        <div>
          <h1 className="page-title">{t('create')}</h1>
          <p className="muted">{t('fillDebtForm') ?? 'Complete the following fields to create a new debt.'}</p>
        </div>
        <div className="actions">
        </div>
      </div>

      <div className="panel neo">
        {error && <div className="alert-error" role="alert">{error}</div>}

        <form onSubmit={handleSubmit(onSubmit)} className="filters-grid two-col" noValidate>
          <div className="field">
            <label className="label">{t('title')}</label>
            <input
              className="input"
              placeholder={t('title') || 'Title'}
              {...register('title', { required: true })}
            />
            <small className="hint">{t('titleHint') ?? 'A short, clear name for the debt.'}</small>
          </div>

          <div className="field">
            <label className="label">{t('amount')}</label>
            <input
              className="input"
              type="number"
              step="0.01"
              placeholder="0.00"
              {...register('amount', { required: true })}
            />
            <small className="hint">{t('amountHint') ?? 'Use dot as decimal separator (e.g., 120.50).'}</small>
          </div>

          <div className="field col-span-2">
            <label className="label">{t('description')}</label>
            <textarea
              className="textarea"
              rows={4}
              placeholder={t('description') || 'Description'}
              {...register('description')}
            />
          </div>

          <div className="field">
            <label className="label">{t('dueDate')}</label>
            <input
              className="input"
              type="date"
              {...register('dueDate', { required: true })}
            />
            <small className="hint">{t('dueDateHint') ?? 'Select a due date for this debt.'}</small>
          </div>

          <div className="field actions-right">
            <button
              className="btn"
              type="submit"
              disabled={submitting}
              aria-busy={submitting}
            >
              {submitting ? (t('loading') ?? '...') : t('save')}
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => router.back()}
              disabled={submitting}
            >
              {t('cancel') ?? 'Cancel'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
