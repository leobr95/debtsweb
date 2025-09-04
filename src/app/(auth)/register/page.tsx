'use client';

import { useForm } from 'react-hook-form';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/store/auth';
import { useI18n } from '@/lib/i18n';
import FormField from '@/components/FormField';
import Link from 'next/link';

type RegisterForm = { email: string; password: string; fullName: string };

export default function RegisterPage() {
  const { t } = useI18n();
  const { register: reg, handleSubmit } = useForm<RegisterForm>();
  const { doRegister, loading, error } = useAuth();
  const router = useRouter();
  const search = useSearchParams();
  const redirectTo = search.get('redirectTo') || '/debts';

  const onSubmit = async (data: RegisterForm) => {
    const ok = await doRegister(data);
    if (ok) router.replace(redirectTo);
  };

  return (
    <div className="auth-center">
      <div className="card auth-card ard debt neo">
        <h1 className="auth-title">{t('register')}</h1>

        {error && <div className="alert-error" role="alert">{error}</div>}

        <form onSubmit={handleSubmit(onSubmit)} className="form-stack" noValidate>
          <FormField label={t('fullName')}>
            <input
              className="neo-input"
              placeholder="John Doe"
              autoComplete="name"
              {...reg('fullName', { required: true })}
            />
          </FormField>

          <FormField label={t('email')}>
            <input
              className="neo-input"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              {...reg('email', { required: true })}
            />
          </FormField>

          <FormField label={t('password')}>
            <input
              className="neo-input"
              type="password"
              placeholder="••••••••"
              autoComplete="new-password"
              {...reg('password', { required: true })}
            />
          </FormField>

          <button className="btn neo-primary" disabled={loading} type="submit" aria-busy={loading}>
            {loading ? (t('loading') ?? '...') : t('register')}
          </button>
        </form>

        <div className="auth-footnote">
          <span>{t('login')}?</span>{' '}
          <Link className="link" href={`/login?redirectTo=${encodeURIComponent(redirectTo)}`}>
            {t('login')}
          </Link>
        </div>
      </div>
    </div>
  );
}
