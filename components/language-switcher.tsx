"use client";

import { startTransition, useState } from "react";

import { useRouter } from "next/navigation";

import {
  LANGUAGE_OPTIONS,
  type AppLanguage,
} from "@/lib/i18n";

export function LanguageSwitcher({
  language,
  label,
}: {
  language: AppLanguage;
  label: string;
}) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);

  function setLanguage(nextLanguage: AppLanguage) {
    if (nextLanguage === language) {
      return;
    }

    setIsPending(true);

    void fetch("/api/language", {
      body: JSON.stringify({ language: nextLanguage }),
      headers: {
        "content-type": "application/json",
      },
      method: "POST",
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to save language");
        }

        startTransition(() => {
          router.refresh();
        });
      })
      .finally(() => {
        setIsPending(false);
      });
  }

  return (
    <div aria-busy={isPending} aria-label={label} className="language-switcher" role="group">
      <span className="language-switcher-label">{label}</span>
      <div className="language-switcher-list">
        {LANGUAGE_OPTIONS.map((option) => (
          <button
            aria-pressed={option.code === language}
            className={`language-switcher-button${option.code === language ? " is-active" : ""}`}
            disabled={isPending && option.code !== language}
            key={option.code}
            onClick={() => setLanguage(option.code)}
            type="button"
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}
