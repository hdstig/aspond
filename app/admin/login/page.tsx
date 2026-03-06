import { redirect } from "next/navigation";

import { loginAction } from "@/app/admin/actions";
import { getCurrentAdmin } from "@/lib/auth";

type LoginPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

function getMessageValue(value: string | string[] | undefined) {
  return typeof value === "string" ? value : null;
}

export default async function AdminLoginPage({ searchParams }: LoginPageProps) {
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
        <div>
          <p className="eyebrow">Admin</p>
          <h1>Logg inn</h1>
          <p className="auth-copy">
            Berre administratorar kan leggje til eller endre informasjon om hyttene.
          </p>
        </div>

        <p className="required-legend">Felt merkte med * er påkravde.</p>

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
              E-post <span aria-hidden="true" className="required-mark">*</span>
              <span className="sr-only"> påkravd</span>
            </span>
            <input autoComplete="email" name="email" type="email" required />
          </label>

          <label className="field">
            <span className="field-label">
              Passord <span aria-hidden="true" className="required-mark">*</span>
              <span className="sr-only"> påkravd</span>
            </span>
            <input autoComplete="current-password" name="password" type="password" required />
          </label>

          <button className="button button-primary" type="submit">
            Logg inn
          </button>
        </form>
      </section>
    </main>
  );
}
