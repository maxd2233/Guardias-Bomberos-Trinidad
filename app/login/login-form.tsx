"use client";

import { useActionState } from "react";
import { ArrowRight, Lock } from "lucide-react";
import { login, type LoginState } from "./actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(
    login,
    { error: null }
  );

  return (
    <form action={action} className="flex flex-col gap-4">
      <div>
        <div className="flex items-center justify-between">
          <label
            htmlFor="numero_ingreso"
            className="block text-[12px] font-bold uppercase tracking-[0.15em] text-[#9ca7a1]"
          >
            Número de Legajo
          </label>
          <span className="font-mono text-[11px] text-[#6b7a72]">
            3 dígitos
          </span>
        </div>

        <div className="relative mt-2">
          <input
            id="numero_ingreso"
            name="numero_ingreso"
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete="off"
            autoFocus
            placeholder="042"
            aria-invalid={state.error ? true : undefined}
            aria-describedby={state.error ? "login-error" : undefined}
            className="h-16 w-full rounded-2xl px-4 text-center font-mono text-3xl font-bold tracking-[0.3em] text-white placeholder:tracking-normal placeholder:text-white/20 focus:outline-none transition-all duration-200"
            style={{
              background: "rgba(5, 8, 6, 0.85)",
              border: "1px solid rgba(255, 255, 255, 0.16)",
              boxShadow: "inset 0 2px 4px rgba(0, 0, 0, 0.6)",
            }}
            onFocus={(e) => {
              e.currentTarget.style.border = "1px solid rgba(200, 16, 46, 0.90)";
              e.currentTarget.style.boxShadow =
                "0 0 0 3px rgba(200, 16, 46, 0.25), 0 0 20px rgba(200, 16, 46, 0.20), inset 0 2px 4px rgba(0, 0, 0, 0.6)";
            }}
            onBlur={(e) => {
              e.currentTarget.style.border = "1px solid rgba(255, 255, 255, 0.16)";
              e.currentTarget.style.boxShadow = "inset 0 2px 4px rgba(0, 0, 0, 0.6)";
            }}
          />
        </div>
      </div>

      {state.error ? (
        <p
          id="login-error"
          role="alert"
          className="rounded-xl border-l-4 border-fire bg-fire/20 px-4 py-3 text-[14px] font-semibold text-white animate-shake shadow-[0_4px_16px_rgba(200,16,46,0.25)]"
          style={{
            border: "1px solid rgba(200, 16, 46, 0.40)",
            borderLeft: "4px solid #c8102e",
          }}
        >
          {state.error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="group relative mt-1 inline-flex h-14 w-full cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-r from-[#c8102e] to-[#a30d25] px-6 text-[16px] font-bold uppercase tracking-[0.1em] text-white transition-all duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60"
        style={{
          boxShadow:
            "0 0 24px rgba(200, 16, 46, 0.40), 0 4px 16px rgba(0, 0, 0, 0.5)",
          border: "1px solid rgba(255, 255, 255, 0.20)",
        }}
        onMouseEnter={(e) => {
          if (!pending) {
            e.currentTarget.style.boxShadow =
              "0 0 36px rgba(200, 16, 46, 0.65), 0 6px 24px rgba(0, 0, 0, 0.6)";
          }
        }}
        onMouseLeave={(e) => {
          if (!pending) {
            e.currentTarget.style.boxShadow =
              "0 0 24px rgba(200, 16, 46, 0.40), 0 4px 16px rgba(0, 0, 0, 0.5)";
          }
        }}
      >
        {pending ? (
          "Ingresando al sistema…"
        ) : (
          <>
            <span>Ingresar al Tablero</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
          </>
        )}
      </button>
    </form>
  );
}
