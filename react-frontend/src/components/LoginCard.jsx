import React from "react";
import { DEMO_USERS } from "../demoUsers";

export default function LoginCard({ onLogin, onFillDemo, message }) {
  return (
    <div className="bg-panel border border-white/5 rounded-2xl p-6 card-glow">
      <div className="flex flex-col gap-2 mb-4">
        <p className="uppercase tracking-[0.2em] text-xs text-slate-400">
          Login
        </p>
        <h2 className="text-xl font-semibold">Access your dashboard</h2>
        <p className="text-slate-400 text-sm">
          Use a demo account to explore. Authentication is client-side for now.
        </p>
        <div className="flex flex-wrap gap-2 text-xs text-slate-300">
          {DEMO_USERS.map((u) => (
            <span
              key={u.email}
              className="border border-white/10 rounded-xl px-3 py-2 bg-white/5"
            >
              {u.email} / {u.password}
            </span>
          ))}
        </div>
      </div>

      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          onLogin(form.get("email"), form.get("password"));
        }}
      >
        <label className="flex flex-col gap-2 text-sm text-slate-200">
          <span>Email</span>
          <input
            className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-accent"
            name="email"
            type="email"
            placeholder="you@example.com"
            required
          />
        </label>
        <label className="flex flex-col gap-2 text-sm text-slate-200">
          <span>Password</span>
          <input
            className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-accent"
            name="password"
            type="password"
            placeholder="********"
            required
          />
        </label>
        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            className="px-4 py-3 rounded-xl bg-gradient-to-r from-accent to-mint text-surface font-semibold shadow-neon"
          >
            Sign in
          </button>
          <button
            type="button"
            className="px-4 py-3 rounded-xl border border-white/10 text-slate-200"
            onClick={onFillDemo}
          >
            Fill demo
          </button>
        </div>
        <p className="text-sm text-slate-300 min-h-[20px]" role="status">
          {message}
        </p>
      </form>
    </div>
  );
}
