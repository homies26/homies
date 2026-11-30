import { useState, type FormEvent } from 'react';
import { ArrowLeft, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import type { AuthStatus } from '../types/portfolio';
import { loginAdmin, setupAdminPasscode } from '../utils/api';

interface StudioAuthScreenProps {
  configured: boolean;
  onAuthenticated: (status: AuthStatus) => void;
  onBackToPortfolio: () => void;
}

export function StudioAuthScreen({
  configured,
  onAuthenticated,
  onBackToPortfolio,
}: StudioAuthScreenProps) {
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');

    if (!configured && passcode !== confirmPasscode) {
      setError('Passcodes do not match.');
      return;
    }

    setLoading(true);
    try {
      const next = configured
        ? await loginAdmin(passcode)
        : await setupAdminPasscode(passcode);
      onAuthenticated(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0d0b14] px-5 py-10 text-[#f5f3ff]">
      <div className="w-full max-w-[420px] rounded-2xl border border-[#29233d] bg-[#151221] p-7 shadow-[0_24px_70px_rgba(0,0,0,0.65)]">
        <div className="flex items-center justify-between">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#6d28d9]/20 text-[#a78bfa]">
            {configured ? (
              <Lock className="h-5 w-5" aria-hidden="true" />
            ) : (
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            )}
          </span>
          <button
            type="button"
            onClick={onBackToPortfolio}
            className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#b4accb] transition-colors hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Public Portfolio</span>
          </button>
        </div>

        <h1 className="mt-5 text-xl font-extrabold tracking-tight text-white">
          {configured ? 'Private Media Studio' : 'Set Up Your Studio Passcode'}
        </h1>
        <p className="mt-1.5 text-xs leading-relaxed text-[#9b93b5]">
          {configured
            ? 'Media management controls are hidden from public visitors. Enter your studio passcode to unlock uploads and project editing.'
            : 'First-time setup: choose an admin passcode (min. 6 characters). Your passcode is hashed on disk and keeps Media Studio restricted to you.'}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block text-xs font-semibold text-[#d8d0ec]">
            {configured ? 'Admin Passcode' : 'Create Passcode (min. 6 chars)'}
            <div className="relative mt-1.5">
              <KeyRound
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#7e7599]"
                aria-hidden="true"
              />
              <input
                type="password"
                required
                minLength={6}
                autoFocus
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-[#2f2847] bg-[#0e0c16] py-2.5 pr-3.5 pl-9 text-sm text-white outline-none focus:border-[#7c3aed] focus:ring-2 focus:ring-[#7c3aed]/25"
              />
            </div>
          </label>

          {!configured && (
            <label className="block text-xs font-semibold text-[#d8d0ec]">
              Confirm Passcode
              <input
                type="password"
                required
                minLength={6}
                value={confirmPasscode}
                onChange={(e) => setConfirmPasscode(e.target.value)}
                placeholder="••••••••"
                className="mt-1.5 w-full rounded-xl border border-[#2f2847] bg-[#0e0c16] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#7c3aed] focus:ring-2 focus:ring-[#7c3aed]/25"
              />
            </label>
          )}

          {error && (
            <p
              role="alert"
              className="rounded-lg border border-rose-500/30 bg-rose-950/40 px-3 py-2 text-xs font-medium text-rose-200"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full cursor-pointer rounded-xl bg-[#6d28d9] px-4 py-2.5 text-sm font-bold text-white shadow-[0_6px_18px_rgba(109,40,217,0.3)] transition-colors hover:bg-[#5b21b6] disabled:opacity-60"
          >
            {loading
              ? 'Verifying...'
              : configured
                ? 'Unlock Media Studio'
                : 'Save Passcode & Open Studio'}
          </button>
        </form>
      </div>
    </div>
  );
}
