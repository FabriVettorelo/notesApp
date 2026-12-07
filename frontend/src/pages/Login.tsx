import { useState, type FormEvent } from 'react';
import { LogIn, Sparkles } from 'lucide-react';
import * as api from '../lib/api';
import { setSession } from '../lib/auth';

const EMAIL_MAX_LENGTH = 254;
const PASSWORD_MAX_LENGTH = 128;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type FieldErrors = {
  email?: string;
  password?: string;
};

type LoginProps = {
  onSuccess: () => void;
};

export function Login({ onSuccess }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function validate(): FieldErrors {
    const nextErrors: FieldErrors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      nextErrors.email = 'Please enter your email.';
    } else if (trimmedEmail.length > EMAIL_MAX_LENGTH) {
      nextErrors.email = `Email must be at most ${EMAIL_MAX_LENGTH} characters.`;
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      nextErrors.password = 'Please enter your password.';
    } else if (password.length > PASSWORD_MAX_LENGTH) {
      nextErrors.password = `Password must be at most ${PASSWORD_MAX_LENGTH} characters.`;
    }

    return nextErrors;
  }

  async function submitLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    const nextErrors = validate();
    setErrors(nextErrors);
    if (nextErrors.email || nextErrors.password) return;

    setIsSubmitting(true);
    try {
      const { accessToken, email: confirmedEmail } = await api.login(email.trim(), password);
      setSession(accessToken, confirmedEmail);
      onSuccess();
    } catch (err) {
      setFormError((err as Error).message || 'Invalid email or password.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <div className="pointer-events-none fixed inset-0 opacity-[0.035] [background-image:radial-gradient(#1d2321_0.6px,transparent_0.6px)] [background-size:14px_14px]" />
      <div className="mx-auto grid min-h-screen max-w-[1440px] lg:grid-cols-[0.92fr_1.08fr]">
        <section className="relative hidden overflow-hidden bg-teal-100 px-12 py-10 lg:flex lg:flex-col">
          <div className="relative z-10 flex items-center gap-3">
            <div className="flex h-10 w-10 rotate-[-6deg] items-center justify-center rounded-[6px] bg-yellow-100 text-lg font-bold text-ink shadow-[4px_4px_0_#ffd8cc]">
              n
            </div>
            <p className="font-display text-xl font-bold tracking-[-0.06em] text-teal-950">
              <span className="text-ink/45">web</span>notepad
            </p>
          </div>
          <div className="relative z-10 mt-auto max-w-[440px] pb-8">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/60 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-teal-950">
              <Sparkles className="h-3.5 w-3.5" /> Save some paper!
            </div>
            <h1 className="font-display text-[clamp(3rem,5vw,5.4rem)] font-semibold leading-[0.95] tracking-[-0.08em] text-teal-950">
              Keep the good stuff close.
            </h1>
            <p className="mt-6 max-w-[360px] text-[15px] leading-7 text-teal-950/60">
              A softer place for the ideas, lists, and little details you want to remember.
            </p>
          </div>
          <div className="absolute -bottom-20 -right-8 h-72 w-72 rounded-full border-[32px] border-white/50" />
          <div className="absolute right-28 top-24 h-32 w-32 rotate-12 rounded-[10px] bg-coral-300/80 shadow-[10px_10px_0_rgba(255,255,255,0.4)]" />
        </section>

        <main className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8">
          <div className="w-full max-w-[430px]">
            <div className="mb-12 flex items-center gap-3 lg:hidden">
              <div className="flex h-9 w-9 rotate-[-6deg] items-center justify-center rounded-[5px] bg-yellow-100 font-bold text-ink shadow-[3px_3px_0_#ffd8cc]">
                n
              </div>
              <span className="font-display text-lg font-bold tracking-[-0.06em] text-teal-950">
                <span className="text-ink/45">web</span>notepad
              </span>
            </div>

            <div className="mb-9">
              <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.16em] text-teal-700">Your quiet corner</p>
              <h2 className="font-display text-4xl font-semibold tracking-[-0.07em] text-ink sm:text-5xl">
                Welcome back.
              </h2>
              <p className="mt-4 max-w-[340px] text-sm leading-6 text-ink/50">
                Pick up where you left off. Your notes are waiting for you.
              </p>
            </div>

            <form onSubmit={submitLogin} noValidate>
              <div>
                <label className="block text-xs font-bold uppercase tracking-[0.12em] text-ink/50" htmlFor="login-email">
                  Email
                </label>
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  maxLength={EMAIL_MAX_LENGTH}
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setErrors((current) => ({ ...current, email: undefined }));
                  }}
                  placeholder="you@example.com"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'login-email-error' : undefined}
                  className={`mt-2 h-12 w-full rounded-xl border bg-white px-4 text-sm outline-none transition placeholder:text-ink/25 focus:border-teal-500 ${errors.email ? 'border-coral-500' : 'border-ink/10'}`}
                />
                {errors.email && (
                  <p id="login-email-error" role="alert" className="mt-2 text-xs font-semibold text-coral-500">
                    {errors.email}
                  </p>
                )}
              </div>
              <div className="mt-5">
                <label className="block text-xs font-bold uppercase tracking-[0.12em] text-ink/50" htmlFor="login-password">
                  Password
                </label>
                <input
                  id="login-password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  maxLength={PASSWORD_MAX_LENGTH}
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setErrors((current) => ({ ...current, password: undefined }));
                  }}
                  placeholder="Enter your password"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? 'login-password-error' : undefined}
                  className={`mt-2 h-12 w-full rounded-xl border bg-white px-4 text-sm outline-none transition placeholder:text-ink/25 focus:border-teal-500 ${errors.password ? 'border-coral-500' : 'border-ink/10'}`}
                />
                {errors.password && (
                  <p id="login-password-error" role="alert" className="mt-2 text-xs font-semibold text-coral-500">
                    {errors.password}
                  </p>
                )}
              </div>

              {formError && (
                <div role="alert" className="mt-5 rounded-xl border border-coral-300 bg-coral-100 px-4 py-3 text-sm font-medium text-coral-950">
                  {formError}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-8 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-teal-100 px-5 text-sm font-bold text-teal-950 transition hover:bg-teal-100 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <LogIn className="h-4 w-4 text-teal-700" />
                {isSubmitting ? 'Signing in...' : 'Enter webnotepad'}
              </button>
            </form>
            <p className="mt-8 text-center text-xs leading-5 text-ink/35">
              Demo login — see the project README for the default credentials.
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
