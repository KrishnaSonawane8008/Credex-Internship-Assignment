import React, { useState } from "react";
import { ArrowRight, CheckCircle2, Loader2, Lock, Mail } from "lucide-react";
import { authService, type AuthResponse } from "../services/authService"; // adjust path if needed
import { useNavigate } from "react-router";

export interface LoginFormValues {
  email: string;
  password: string;
}

interface LoginPageProps {
  onSubmit?: (values: LoginFormValues) => void | Promise<void>;
  onAuthSuccess?: (auth: AuthResponse) => void;
  onNavigate?: (path: string) => void;
}

interface LoginErrors {
  email?: string;
  password?: string;
  form?: string;
}

const LoginPage: React.FC<LoginPageProps> = ({
  onSubmit,
  onAuthSuccess,
  onNavigate,
}) => {
  
  const [values, setValues] = useState<LoginFormValues>({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState<LoginErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    path: string
  ) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate(path);
    }
  };

  const navigate=useNavigate()

  const updateField = (field: keyof LoginFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field] || errors.form) {
      setErrors((prev) => ({ ...prev, [field]: undefined, form: undefined }));
    }
  };

  const validate = (): LoginErrors => {
    const next: LoginErrors = {};
    if (!values.email.trim()) {
      next.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      next.email = "Enter a valid email address.";
    }
    if (!values.password) {
      next.password = "Password is required.";
    }
    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    setStatusMessage(null);
    try {
      const normalized = {
        email: values.email.trim(),
        password: values.password,
      };

      if (onSubmit) {
        await onSubmit(normalized);
      } else {
        const auth = await authService.login(normalized);
        setStatusMessage(`Signed in as ${auth.user.email}.`);
        onAuthSuccess?.(auth);
        navigate("/calculator",{
            state: {
                username: auth.user.username,
                useremail: normalized.email,
            }
        });
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Invalid email or password.";
      setErrors({ form: msg });
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = (hasError?: boolean) =>
    `w-full rounded-xl border bg-slate-950 py-2.5 pl-10 pr-3.5 text-sm text-white placeholder:text-slate-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
      hasError
        ? "border-rose-500 focus:border-rose-400"
        : "border-slate-700 focus:border-emerald-500"
    }`;

  return (
    <div className="flex min-h-screen flex-col justify-between bg-slate-950 text-slate-100 selection:bg-emerald-500/30 selection:text-emerald-200">
      {/* Header */}
      <header className="border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, "/")}
            className="flex items-center gap-2.5 text-lg font-semibold tracking-tight text-white"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500 font-bold text-slate-950">
              M
            </span>
            <span>Meterline</span>
          </a>

          <a
            href="/signup"
            onClick={(e) => handleLinkClick(e, "/signup")}
            className="text-sm font-medium text-slate-300 transition hover:text-white"
          >
            Create account
          </a>
        </div>
      </header>

      {/* Main */}
      <main className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-80 w-[40rem] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-3xl"
        />

        <div className="relative w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-2xl sm:p-8">
          <div className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
              Welcome back
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">
              Sign in to Meterline
            </h1>
            <p className="mt-1.5 text-sm text-slate-400">
              Access your saved cost reports or jump straight into{" "}
              <a
                href="/calculator"
                onClick={(e) => handleLinkClick(e, "/calculator")}
                className="text-emerald-400 hover:text-emerald-300"
              >
                calculator
              </a>
              .
            </p>
          </div>

          {errors.form && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300"
            >
              {errors.form}
            </div>
          )}

          {statusMessage && (
            <div
              role="status"
              className="mb-4 flex items-start gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <span>{statusMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <fieldset disabled={isSubmitting} className="space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-medium text-slate-300"
                >
                  Work email
                </label>
                <div className="relative mt-1.5">
                  <Mail
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                    aria-hidden="true"
                  />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    value={values.email}
                    onChange={(e) => updateField("email", e.target.value)}
                    aria-invalid={Boolean(errors.email)}
                    placeholder="alex@company.com"
                    className={inputClass(Boolean(errors.email))}
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 text-xs text-rose-400">{errors.email}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-medium text-slate-300"
                >
                  Password
                </label>
                <div className="relative mt-1.5">
                  <Lock
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                    aria-hidden="true"
                  />
                  <input
                    id="login-password"
                    type="password"
                    autoComplete="current-password"
                    value={values.password}
                    onChange={(e) => updateField("password", e.target.value)}
                    aria-invalid={Boolean(errors.password)}
                    placeholder="••••••••"
                    className={inputClass(Boolean(errors.password))}
                  />
                </div>
                {errors.password && (
                  <p className="mt-1 text-xs text-rose-400">{errors.password}</p>
                )}
              </div>
            </fieldset>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-400">
            New to Meterline?{" "}
            <a
              href="/signup"
              onClick={(e) => handleLinkClick(e, "/signup")}
              className="font-medium text-emerald-400 hover:text-emerald-300"
            >
              Create an account
            </a>
          </p>
        </div>
      </main>

      <footer className="border-t border-slate-800/80 py-6 text-center text-xs text-slate-500">
        Meterline · Round 1 assignment
      </footer>
    </div>
  );
};

export default LoginPage;
