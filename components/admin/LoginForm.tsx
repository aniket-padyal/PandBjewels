"use client"; // Runs in the browser: shows the error and the "Logging in…" state

import { useActionState } from "react";
import { logIn, type LoginState } from "@/app/admin/login/actions";

const INITIAL_STATE: LoginState = { error: null, email: "" };

const INPUT =
  "block w-full rounded border border-gray-300 dark:border-white/20 bg-white dark:bg-[#1c1a16] px-3 py-2 outline-none focus:border-gray-900 dark:focus:border-[#E8E2D0]";

const LoginForm = () => {
  const [state, formAction, pending] = useActionState(logIn, INITIAL_STATE);

  return (
    <form action={formAction} className="space-y-5">
      <div>
        <label htmlFor="admin-email" className="block text-sm font-medium">
          Email
        </label>
        <input
          id="admin-email"
          name="email"
          type="email"
          autoComplete="username"
          required
          defaultValue={state.email}
          className={`mt-1 ${INPUT}`}
        />
      </div>

      <div>
        <label htmlFor="admin-password" className="block text-sm font-medium">
          Password
        </label>
        {/* No defaultValue: the password is never sent back to the browser */}
        <input
          id="admin-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={`mt-1 ${INPUT}`}
        />
      </div>

      {state.error && (
        <p
          role="alert"
          className="rounded border border-red-700/30 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-400/30 dark:bg-red-950/40 dark:text-red-300"
        >
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full cursor-pointer rounded bg-gray-900 px-6 py-3 text-white hover:bg-gray-700 dark:bg-[#E8E2D0] dark:text-gray-900 dark:hover:bg-[#d6cfb9] disabled:cursor-wait disabled:opacity-60 transition-colors"
      >
        {pending ? "Logging in…" : "Log in"}
      </button>
    </form>
  );
};

export default LoginForm;
