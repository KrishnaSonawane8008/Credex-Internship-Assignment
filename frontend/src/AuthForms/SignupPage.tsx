import React, { useState } from "react";
import {
  ArrowRight,
  AtSign,
  Briefcase,
  Building2,
  CheckCircle2,
  DollarSign,
  Loader2,
  Lock,
  Mail,
} from "lucide-react";
import { authService, type AuthResponse } from "../services/authService"; // adjust path if needed
import { useNavigate } from "react-router";

export interface SignupFormValues {
  username: string;
  email: string;
  password: string;
  company_name: string;
  role: string;
  monthly_spend: string;
}

interface SignupPageProps {
  onSubmit?: (values: SignupFormValues) => void | Promise<void>;
  onAuthSuccess?: (auth: AuthResponse) => void;
  onNavigate?: (path: string) => void;
}

interface SignupErrors {
  username?: string;
  email?: string;
  password?: string;
  company_name?: string;
  role?: string;
  monthly_spend?: string;
  form?: string;
}

const SignupPage: React.FC<SignupPageProps> = ({
  onSubmit,
  onAuthSuccess,
  onNavigate,
}) => {
  const [values, setValues] = useState<SignupFormValues>({
    username: "",
    email: "",
    password: "",
    company_name: "",
    role: "",
    monthly_spend: "",
  });
  const [errors, setErrors] = useState<SignupErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const navigate=useNavigate()

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    path: string
  ) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate(path);
    }
  };

  const updateField = (field: keyof SignupFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field] || errors.form) {
      setErrors((prev) => ({ ...prev, [field]: undefined, form: undefined }));
    }
  };

  const validate = (): SignupErrors => {
    const next: SignupErrors = {};

    if (!values.username.trim()) {
      next.username = "Username is required.";
    } else if (!/^[a-zA-Z0-9._-]{2,32}$/.test(values.username.trim())) {
      next.username =
        "Use 2-32 letters, numbers, dots, underscores, or hyphens.";
    }

    if (!values.email.trim()) {
      next.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      next.email = "Enter a valid email address.";
    }

    if (!values.password.trim()) {
      next.password = "Password is required.";
    } else if (values.password.length < 8) {
      next.password = "Password must be at least 8 characters.";
    }

    if (values.monthly_spend.trim() !== "") {
      const spend = Number(values.monthly_spend);
      if (!Number.isFinite(spend) || spend < 0) {
        next.monthly_spend = "Enter a valid monthly spend (0 or greater).";
      }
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
      const normalized: SignupFormValues = {
        username: values.username.trim(),
        email: values.email.trim(),
        password: values.password,
        company_name: values.company_name.trim(),
        role: values.role.trim(),
        monthly_spend: values.monthly_spend.trim(),
      };

      if (onSubmit) {
        await onSubmit(normalized);
      } else {
        const auth = await authService.signup({
          username: normalized.username,
          email: normalized.email,
          password: normalized.password,
          company_name: normalized.company_name || null,
          role: normalized.role || null,
          monthly_spend:
            normalized.monthly_spend === ""
              ? null
              : Number(normalized.monthly_spend),
        });

        setStatusMessage(`Account created for ${auth.user.email}.`);
        onAuthSuccess?.(auth);
        navigate("/calculator",{
            state: {
                username: normalized.username,
                useremail: normalized.email,
            }
        });
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not create your account.";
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
            href="/login"
            onClick={(e) => handleLinkClick(e, "/login")}
            className="text-sm font-medium text-slate-300 transition hover:text-white"
          >
            Sign in
          </a>
        </div>
      </header>

      {/* Main */}
      <main className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-80 w-[40rem] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-3xl"
        />

        <div className="relative w-full max-w-xl rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-2xl sm:p-8">
          <div className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
              Create account
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">
              Save and share LLM reports
            </h1>
            <p className="mt-1.5 text-sm text-slate-400">
              You can still run calculations anonymously—sign up only when you
              want persistent saved reports.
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
                  htmlFor="signup-username"
                  className="block text-xs font-medium text-slate-300"
                >
                  Username <span className="text-rose-400">*</span>
                </label>
                <div className="relative mt-1.5">
                  <AtSign
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                    aria-hidden="true"
                  />
                  <input
                    id="signup-username"
                    type="text"
                    required
                    autoComplete="username"
                    value={values.username}
                    onChange={(e) => updateField("username", e.target.value)}
                    aria-invalid={Boolean(errors.username)}
                    placeholder="alex_rivera"
                    className={inputClass(Boolean(errors.username))}
                  />
                </div>
                {errors.username && (
                  <p className="mt-1 text-xs text-rose-400">
                    {errors.username}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="signup-email"
                  className="block text-xs font-medium text-slate-300"
                >
                  Work email <span className="text-rose-400">*</span>
                </label>
                <div className="relative mt-1.5">
                  <Mail
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                    aria-hidden="true"
                  />
                  <input
                    id="signup-email"
                    type="email"
                    required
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
                  htmlFor="signup-password"
                  className="block text-xs font-medium text-slate-300"
                >
                  Password <span className="text-rose-400">*</span>
                </label>
                <div className="relative mt-1.5">
                  <Lock
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                    aria-hidden="true"
                  />
                  <input
                    id="signup-password"
                    type="password"
                    required
                    autoComplete="new-password"
                    value={values.password}
                    onChange={(e) => updateField("password", e.target.value)}
                    aria-invalid={Boolean(errors.password)}
                    placeholder="At least 8 characters"
                    className={inputClass(Boolean(errors.password))}
                  />
                </div>
                {errors.password && (
                  <p className="mt-1 text-xs text-rose-400">
                    {errors.password}
                  </p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="signup-company-name"
                    className="block text-xs font-medium text-slate-300"
                  >
                    Company name{" "}
                    <span className="text-slate-500">(optional)</span>
                  </label>
                  <div className="relative mt-1.5">
                    <Building2
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                      aria-hidden="true"
                    />
                    <input
                      id="signup-company-name"
                      type="text"
                      autoComplete="organization"
                      value={values.company_name}
                      onChange={(e) =>
                        updateField("company_name", e.target.value)
                      }
                      aria-invalid={Boolean(errors.company_name)}
                      placeholder="Acme AI"
                      className={inputClass(Boolean(errors.company_name))}
                    />
                  </div>
                  {errors.company_name && (
                    <p className="mt-1 text-xs text-rose-400">
                      {errors.company_name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="signup-role"
                    className="block text-xs font-medium text-slate-300"
                  >
                    Role <span className="text-slate-500">(optional)</span>
                  </label>
                  <div className="relative mt-1.5">
                    <Briefcase
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                      aria-hidden="true"
                    />
                    <input
                      id="signup-role"
                      type="text"
                      autoComplete="organization-title"
                      value={values.role}
                      onChange={(e) => updateField("role", e.target.value)}
                      aria-invalid={Boolean(errors.role)}
                      placeholder="Staff Engineer / Founder"
                      className={inputClass(Boolean(errors.role))}
                    />
                  </div>
                  {errors.role && (
                    <p className="mt-1 text-xs text-rose-400">{errors.role}</p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="signup-monthly-spend"
                  className="block text-xs font-medium text-slate-300"
                >
                  Monthly spend (USD){" "}
                  <span className="text-slate-500">(optional)</span>
                </label>
                <div className="relative mt-1.5">
                  <DollarSign
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                    aria-hidden="true"
                  />
                  <input
                    id="signup-monthly-spend"
                    type="number"
                    min={0}
                    step="any"
                    value={values.monthly_spend}
                    onChange={(e) =>
                      updateField("monthly_spend", e.target.value)
                    }
                    aria-invalid={Boolean(errors.monthly_spend)}
                    placeholder="e.g. 2500"
                    className={inputClass(Boolean(errors.monthly_spend))}
                  />
                </div>
                {errors.monthly_spend && (
                  <p className="mt-1 text-xs text-rose-400">
                    {errors.monthly_spend}
                  </p>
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
                  Creating account...
                </>
              ) : (
                <>
                  Create account
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-400">
            Already have an account?{" "}
            <a
              href="/login"
              onClick={(e) => handleLinkClick(e, "/login")}
              className="font-medium text-emerald-400 hover:text-emerald-300"
            >
              Sign in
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

export default SignupPage;
