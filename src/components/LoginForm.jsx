import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function EyeIcon({ open }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
      {!open && <line x1="3" y1="3" x2="21" y2="21" />}
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

function Field({ type = "text", placeholder, value, onChange, error, reveal, onReveal, autoComplete }) {
  return (
    <div>
      <div
        className={`flex h-10 items-center rounded-lg border bg-[#16161a] transition-[border-color,box-shadow] duration-200 focus-within:border-[#8b5cf6] focus-within:shadow-[0_0_0_3px_rgba(139,92,246,0.15),0_0_14px_rgba(139,92,246,0.18)] ${
          error ? "border-red-500/60" : "border-white/5"
        }`}
      >
        <input
          type={type}
          placeholder={placeholder}
          aria-label={placeholder}
          aria-invalid={!!error}
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-full w-full min-w-0 bg-transparent px-3 text-[13px] text-white outline-none placeholder:text-[#6b6b70]"
        />
        {onReveal && (
          <button
            type="button"
            onClick={onReveal}
            aria-label={reveal ? "Hide password" : "Show password"}
            className="mr-1 grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-md text-[#6b6b70] transition-colors hover:text-white focus-visible:text-white focus-visible:outline-none"
          >
            <EyeIcon open={reveal} />
          </button>
        )}
      </div>
      {error && <p className="mt-1 pl-1 text-[11px] leading-tight text-red-400">{error}</p>}
    </div>
  );
}

export default function LoginForm() {
  const reduceMotion = useReducedMotion();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [success, setSuccess] = useState(false);

  const validate = (vals = { email, password, confirm }) => {
    const e = {};
    if (!vals.email.trim()) e.email = "Email is required";
    else if (!EMAIL_RE.test(vals.email.trim())) e.email = "Enter a valid email address";
    if (!vals.password) e.password = "Password is required";
    else if (vals.password.length < 6) e.password = "At least 6 characters";
    if (!vals.confirm) e.confirm = "Please confirm your password";
    else if (vals.confirm !== vals.password) e.confirm = "Passwords do not match";
    return e;
  };

  // after the first submit attempt, re-validate live as the user types
  const update = (setter, key) => (v) => {
    setter(v);
    setSuccess(false);
    if (submitted) setErrors(validate({ email, password, confirm, [key]: v }));
  };

  const onSubmit = (ev) => {
    ev.preventDefault();
    setSubmitted(true);
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length === 0) setSuccess(true);
  };

  const hidden = reduceMotion
    ? { opacity: 0 }
    : { opacity: 0, filter: "blur(12px)", scale: 0.96, x: 20 };
  const shown = reduceMotion
    ? { opacity: 1 }
    : { opacity: 1, filter: "blur(0px)", scale: 1, x: 0 };

  return (
    <motion.form
      noValidate
      onSubmit={onSubmit}
      initial={hidden}
      animate={{ ...shown, transition: { duration: 0.6, delay: 0.15, ease: "easeOut" } }}
      exit={{ ...hidden, transition: { duration: 0.45, ease: "easeIn" } }}
      className="w-[300px] rounded-2xl border border-white/[0.06] bg-[rgba(30,30,34,0.75)] p-7 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8),0_10px_30px_rgba(0,0,0,0.45)] backdrop-blur-[12px]"
    >
      <h1 className="mb-[18px] text-center text-xl font-medium text-white">Welcome Back</h1>

      <div className="flex flex-col gap-2.5">
        <Field
          type="email"
          placeholder="Email address"
          autoComplete="email"
          value={email}
          onChange={update(setEmail, "email")}
          error={errors.email}
        />
        <Field
          type={showPw ? "text" : "password"}
          placeholder="Password"
          autoComplete="current-password"
          value={password}
          onChange={update(setPassword, "password")}
          error={errors.password}
          reveal={showPw}
          onReveal={() => setShowPw((s) => !s)}
        />
        <Field
          type={showConfirm ? "text" : "password"}
          placeholder="Confirm Password"
          autoComplete="current-password"
          value={confirm}
          onChange={update(setConfirm, "confirm")}
          error={errors.confirm}
          reveal={showConfirm}
          onReveal={() => setShowConfirm((s) => !s)}
        />
      </div>

      <div className="mt-2.5 mb-4 flex justify-end">
        <a href="#" onClick={(e) => e.preventDefault()}
          className="text-[11px] text-[#a855f7] transition-colors hover:text-[#c084fc]">
          Forgot Password?
        </a>
      </div>

      <button
        type="submit"
        className="h-10 w-full cursor-pointer rounded-lg bg-[linear-gradient(90deg,#6366f1,#a855f7)] text-[13px] font-bold uppercase tracking-[0.08em] text-white shadow-[0_8px_20px_-6px_rgba(139,92,246,0.55)] transition-[filter,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:brightness-110 hover:shadow-[0_12px_26px_-6px_rgba(139,92,246,0.7)] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a855f7]"
      >
        {success ? "✓ Signed in" : "Sign in"}
      </button>

      <div className="my-4 flex items-center gap-3">
        <span className="h-px flex-1 bg-white/[0.07]" />
        <span className="text-[11px] text-[#5a5a5f]">or</span>
        <span className="h-px flex-1 bg-white/[0.07]" />
      </div>

      <button
        type="button"
        className="flex h-[38px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-white/[0.06] bg-[#1c1c20] text-xs text-white transition-colors hover:bg-[#232328] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/30"
      >
        <GoogleIcon />
        Continue with Google
      </button>
    </motion.form>
  );
}
