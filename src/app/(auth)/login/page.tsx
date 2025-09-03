'use client';

import { useForm } from 'react-hook-form';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/store/auth';
import { useI18n } from '@/lib/i18n';
import FormField from '@/components/FormField';
import Link from 'next/link';

type LoginForm = { email: string; password: string };

export default function LoginPage() {
  const { t } = useI18n();
  const { register: reg, handleSubmit } = useForm<LoginForm>();
  const { doLogin, loading, error } = useAuth();
  const router = useRouter();
  const search = useSearchParams();
  const redirectTo = search.get('redirectTo') || '/debts';

  const onSubmit = async (data: LoginForm) => {
    const ok = await doLogin(data);
    if (ok) router.replace(redirectTo);
  };

  return (
    <div className="auth-center">
      <div className="neo-card auth-card">
        <h1 className="auth-title">{t('login')}</h1>

        {error && <div className="alert-error" role="alert">{error}</div>}

        <form onSubmit={handleSubmit(onSubmit)} className="form-stack" noValidate>
          <FormField label={t('email')}>
            <input
              className="neo-input"
              type="email"
              autoComplete="username"
              placeholder="you@example.com"
              {...reg('email', { required: true })}
            />
          </FormField>

          <FormField label={t('password')}>
            <input
              className="neo-input"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              {...reg('password', { required: true })}
            />
          </FormField>

          <button
            className="neo-btn neo-primary"
            disabled={loading}
            aria-busy={loading}
            type="submit"
          >
            {loading ? t('loading') ?? '...' : t('login')}
          </button>
        </form>

        <div className="auth-footnote">
          <span>{t('register')}?</span>{' '}
          <Link className="link" href={`/register?redirectTo=${encodeURIComponent(redirectTo)}`}>
            {t('register')}
          </Link>
        </div>
      </div>
    </div>
  );
}
