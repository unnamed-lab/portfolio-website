"use client";

import { useEffect, useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Copy01Icon, Tick01Icon } from "@hugeicons/core-free-icons";

type CopyState = "idle" | "copied" | "failed";

export default function CopyEmailButton({ email }: { email: string }) {
  const [state, setState] = useState<CopyState>("idle");
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  const copy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(email);
      setState("copied");
    } catch {
      setState("failed");
    }
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 2400);
  };

  return (
    <span className="inline-flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={copy}
        data-state={state}
        className="inline-flex min-h-11 min-w-34 items-center justify-center gap-2 rounded-full border border-rule bg-card px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-forest hover:text-forest data-[state=copied]:border-forest data-[state=copied]:text-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
      >
        {state === "copied" ? (
          <HugeiconsIcon icon={Tick01Icon} size={16} className="text-forest" aria-hidden />
        ) : (
          <HugeiconsIcon icon={Copy01Icon} size={16} aria-hidden />
        )}
        {state === "copied" ? "Copied" : "Copy email"}
      </button>
      <span aria-live="polite" className={state === "failed" ? "text-sm text-muted [overflow-wrap:anywhere]" : "sr-only"}>
        {state === "copied" ? "Email address copied to clipboard." : null}
        {state === "failed" ? (
          <>
            Copy failed — the address is{" "}
            <span className="select-all font-medium text-ink">{email}</span>
          </>
        ) : null}
      </span>
    </span>
  );
}
