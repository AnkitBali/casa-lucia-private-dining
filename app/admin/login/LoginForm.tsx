"use client";

import { useActionState } from "react";
import { login } from "../actions";

const field =
  "mt-1.5 block w-full rounded-lg border border-ink/20 bg-surface px-3.5 py-3 text-base text-ink outline-none transition focus:border-terracotta focus:ring-2 focus:ring-terracotta/30 dark:bg-surface-2";

export default function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(login, {});
  return (
    <form action={action} className="mt-8 space-y-5">
      <input type="hidden" name="next" value={next} />
      <div>
        <label htmlFor="username" className="text-sm font-medium text-ink">
          Username
        </label>
        <input id="username" name="username" required autoComplete="username" defaultValue={state.username} autoFocus className={field} />
      </div>
      <div>
        <label htmlFor="password" className="text-sm font-medium text-ink">
          Password
        </label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className={field} />
      </div>
      {state.error && (
        <p role="alert" className="rounded-lg bg-terracotta/10 px-3.5 py-2.5 text-sm text-terracotta-dark dark:text-accent">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-terracotta-dark px-6 py-3.5 font-medium text-cream transition hover:bg-charcoal disabled:opacity-60 dark:hover:bg-terracotta"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
