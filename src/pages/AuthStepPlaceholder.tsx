import { ArrowLeft } from '@phosphor-icons/react';
import { Link } from 'react-router-dom';
import { AuthLayout } from '../components/auth/AuthLayout';
import { ROUTES, useApp } from '../context/AppContext';

interface AuthStepPlaceholderProps {
  title: string;
  screenCode: string;
  description: string;
}

export function AuthStepPlaceholder({
  title,
  screenCode,
  description,
}: AuthStepPlaceholderProps) {
  const { pendingAuth } = useApp();

  return (
    <AuthLayout backdropVariant="onboarding" cardWidth="auth">
      <div className="flex w-full items-center">
        <Link
          to={ROUTES.auth}
          className="inline-flex items-center gap-2 font-geist text-[14px] font-medium text-text-secondary transition-colors hover:text-text-action"
        >
          <ArrowLeft size={18} weight="regular" aria-hidden="true" />
          <span>Back</span>
        </Link>
      </div>

      <div className="flex w-full flex-col items-start gap-2">
        <span className="inline-block rounded-full bg-chip px-3 py-1 font-inter text-[12px] font-medium text-text-secondary">
          {screenCode}
        </span>
        <h1 className="font-geist text-[20px] leading-[28px] font-semibold text-text-primary">
          {title}
        </h1>
        <p className="font-geist text-[16px] leading-[24px] font-normal text-text-secondary">
          {description}
        </p>
      </div>

      <div className="w-full rounded-[12px] border border-border bg-social-button p-4 text-left font-inter text-[13px] text-text-secondary">
        <p className="font-semibold text-text-primary">Pending Auth Context</p>
        {pendingAuth ? (
          <p className="mt-1">
            Method: <span className="font-medium text-text-action">{pendingAuth.method}</span> ·
            Identifier:{' '}
            <span className="font-medium text-text-action">{pendingAuth.identifier}</span> ·
            Account Type:{' '}
            <span className="font-medium text-text-action">{pendingAuth.accountType}</span>
          </p>
        ) : (
          <p className="mt-1">No identifier entered yet. Go back to enter email or phone.</p>
        )}
      </div>
    </AuthLayout>
  );
}
