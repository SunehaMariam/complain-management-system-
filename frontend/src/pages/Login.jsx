import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ShieldCheck, Loader2, GraduationCap, UserCog, ExternalLink } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const DEMO = import.meta.env.VITE_DEMO_MODE !== "false";
const DEMO_CREDENTIALS = {
  user: { email: "ayesha@demo.edu", password: "Password@123" },
  admin: { email: "admin@institution.edu", password: "Admin@12345" },
};

const OPTIONS = [
  { key: "user", label: "Student / Staff", icon: GraduationCap },
  { key: "admin", label: "Administrator", icon: UserCog },
];

const Login = () => {
  const { login, logout } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const mode = params.get("as") === "admin" ? "admin" : "user";
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const otherMode = mode === "admin" ? "user" : "admin";

  const chooseMode = (key) => {
    setError("");
    setParams(key === "admin" ? { as: "admin" } : {}, { replace: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const user = await login(form.email, form.password);
      if (mode === "admin" && user.role !== "admin") {
        logout();
        setError("This account is not an administrator. Use the Student / Staff option.");
        return;
      }
      if (mode === "user" && user.role === "admin") {
        logout();
        setError("This is an administrator account. Use the Administrator option.");
        return;
      }
      navigate(user.role === "admin" ? "/admin" : "/dashboard");
    } catch (err) {
      const res = err.response?.data;
      if (res?.status === "pending") navigate("/pending");
      else setError(res?.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy-800 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center gap-2 mb-8">
          <ShieldCheck size={26} className="text-amber" />
          <span className="font-serif text-2xl font-semibold text-white">Complain system</span>
        </div>

        <div className="bg-white rounded-lg shadow-card p-8">
          <div role="tablist" aria-label="Sign in as" className="grid grid-cols-2 gap-1 rounded-md bg-surface-sunken p-1 mb-6">
            {OPTIONS.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={mode === key}
                onClick={() => chooseMode(key)}
                className={`flex items-center justify-center gap-2 rounded px-3 py-2 text-sm font-medium transition-colors ${
                  mode === key ? "bg-white text-navy-800 shadow-sm" : "text-ink-muted hover:text-navy-800"
                }`}
              >
                <Icon size={15} />
                {label}
              </button>
            ))}
          </div>

          <h1 className="font-serif text-2xl font-semibold text-navy-800">
            {mode === "admin" ? "Administrator sign in" : "Sign in"}
          </h1>
          <p className="text-sm text-ink-muted mt-1 mb-6">
            {mode === "admin"
              ? "Approve accounts and manage complaints."
              : "Submit and track your complaints."}
          </p>

          {error && (
            <div className="mb-4 text-sm text-danger bg-danger-bg rounded-md px-3 py-2">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-navy-800 mb-1.5">Email</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-md border border-surface-border px-3 py-2.5 text-sm focus:border-navy-400 outline-none"
                placeholder="you@institution.edu"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-navy-800 mb-1.5">Password</label>
              <input
                type="password"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full rounded-md border border-surface-border px-3 py-2.5 text-sm focus:border-navy-400 outline-none"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 rounded-md bg-navy-700 text-white font-medium py-2.5 text-sm hover:bg-navy-600 transition-colors disabled:opacity-60"
            >
              {submitting && <Loader2 size={16} className="animate-spin" />}
              {mode === "admin" ? "Sign in as administrator" : "Sign in"}
            </button>
          </form>

          {mode === "user" && (
            <p className="text-sm text-ink-muted text-center mt-6">
              Don't have an account?{" "}
              <Link to="/register" className="text-navy-700 font-medium hover:underline">
                Register here
              </Link>
            </p>
          )}

          {DEMO && (
            <div className="mt-6 border-t border-surface-border pt-4 flex flex-col gap-2 text-sm">
              <button
                type="button"
                onClick={() => setForm(DEMO_CREDENTIALS[mode])}
                className="text-navy-700 font-medium hover:underline text-left"
              >
                Fill demo {mode === "admin" ? "admin" : "student"} login
              </button>
              <a
                href={otherMode === "admin" ? "/login?as=admin" : "/login"}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-navy-700 font-medium hover:underline"
              >
                <ExternalLink size={14} />
                Open {otherMode === "admin" ? "Administrator" : "Student"} login in a new tab
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;