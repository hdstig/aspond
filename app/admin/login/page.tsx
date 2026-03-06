import { redirect } from "next/navigation";

import { loginAction } from "@/app/admin/actions";
import { LanguageSwitcher } from "@/components/language-switcher";
import { getCurrentAdmin } from "@/lib/auth";
import { getDictionary } from "@/lib/i18n";
import { getPreferredLanguage } from "@/lib/i18n-server";

type LoginPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

function getMessageValue(value: string | string[] | undefined) {
  return typeof value === "string" ? value : null;
}

export default async function AdminLoginPage({ searchParams }: LoginPageProps) {
  const language = await getPreferredLanguage();
  const dictionary = getDictionary(language);
  const admin = await getCurrentAdmin();

  if (admin) {
    redirect("/admin");
  }

  const resolvedSearchParams = searchParams ? await searchParams : {};
  const message = getMessageValue(resolvedSearchParams.message);
  const error = getMessageValue(resolvedSearchParams.error);

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <div className="page-toolbar page-toolbar-compact">
          <LanguageSwitcher label={dictionary.languageSwitcher.label} language={language} />
        </div>

        <div>
          <p className="eyebrow">{dictionary.adminLogin.eyebrow}</p>
          <h1>{dictionary.adminLogin.title}</h1>
          <p className="auth-copy">{dictionary.adminLogin.copy}</p>
        </div>

        <p className="required-legend">{dictionary.adminLogin.requiredLegend}</p>

        {message ? (
          <p aria-live="polite" className="notice notice-success" role="status">
            {message}
          </p>
        ) : null}
        {error ? (
          <p aria-live="assertive" className="notice notice-error" role="alert">
            {error}
          </p>
        ) : null}

        <form action={loginAction} className="auth-form">
          <label className="field">
            <span className="field-label">
              {dictionary.adminLogin.email} <span aria-hidden="true" className="required-mark">*</span>
              <span className="sr-only"> {dictionary.common.requiredField}</span>
            </span>
            <input autoComplete="email" name="email" type="email" required />
          </label>

          <label className="field">
            <span className="field-label">
              {dictionary.adminLogin.password} <span aria-hidden="true" className="required-mark">*</span>
              <span className="sr-only"> {dictionary.common.requiredField}</span>
            </span>
            <input autoComplete="current-password" name="password" type="password" required />
          </label>

          <button className="button button-primary" type="submit">
            {dictionary.adminLogin.submit}
          </button>
        </form>
      </section>
    </main>
  );
}
