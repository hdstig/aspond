import Image from "next/image";
import Link from "next/link";

import type { CabinCard } from "@/lib/types";

import {
  createCabinAction,
  deleteCabinAction,
  deleteCabinImageAction,
  logoutAction,
  updateCabinAction,
  uploadCabinImageAction,
} from "@/app/admin/actions";
import { AdminCabinForm } from "@/components/admin-cabin-form";
import { ConfirmForm } from "@/components/confirm-form";
import { LanguageSwitcher } from "@/components/language-switcher";
import { requireAdmin } from "@/lib/auth";
import { toCabinFormValues } from "@/lib/cabin-form";
import { getAllCabins } from "@/lib/data";
import { getDictionary, type AppLanguage } from "@/lib/i18n";
import { getPreferredLanguage } from "@/lib/i18n-server";

type AdminPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

function getMessageValue(value: string | string[] | undefined) {
  return typeof value === "string" ? value : null;
}

function CabinEditor({ cabin, language }: { cabin: CabinCard; language: AppLanguage }) {
  const dictionary = getDictionary(language);
  const values = toCabinFormValues(cabin);

  return (
    <article className="admin-card">
      <div className="admin-card-head">
        <div>
          <h2>{cabin.name}</h2>
          <p>{cabin.slug}</p>
        </div>
        <div className="status-chip">
          {cabin.isPublished ? dictionary.common.publishedStatus : dictionary.common.draftStatus}
        </div>
      </div>

      <AdminCabinForm
        formAction={updateCabinAction}
        language={language}
        submitLabel={dictionary.admin.saveChanges}
        values={values}
      />

      <section className="image-admin-section">
        <div className="section-heading section-heading-tight">
          <div>
            <p className="eyebrow">{dictionary.admin.imageEyebrow}</p>
            <h3>{dictionary.admin.imageTitle}</h3>
          </div>
        </div>

        <form action={uploadCabinImageAction} className="image-upload-form">
          <input name="cabinId" type="hidden" value={cabin.id} />
          <label className="field">
            <span className="field-label">
              {dictionary.admin.imageFile} <span aria-hidden="true" className="required-mark">*</span>
              <span className="sr-only"> {dictionary.common.requiredField}</span>
            </span>
            <input accept="image/*" name="image" required type="file" />
          </label>
          <label className="field">
            <span className="field-label">
              {dictionary.admin.altText} <span aria-hidden="true" className="required-mark">*</span>
              <span className="sr-only"> {dictionary.common.requiredField}</span>
            </span>
            <input name="altText" required type="text" />
          </label>
          <label className="field field-full">
            <span className="field-label">{dictionary.admin.caption}</span>
            <input name="caption" type="text" />
          </label>
          <button className="button button-secondary" type="submit">
            {dictionary.admin.uploadImage}
          </button>
        </form>

        <div className="image-list">
          {cabin.images.length > 0 ? (
            cabin.images.map((image) => (
              <figure className="image-admin-card" key={image.id}>
                <Image
                  alt={image.altText}
                  height={720}
                  src={image.src}
                  unoptimized
                  width={960}
                />
                <figcaption>
                  <strong>{image.altText}</strong>
                  <span>{image.caption ?? dictionary.admin.noCaption}</span>
                </figcaption>
                <form action={deleteCabinImageAction}>
                  <input name="imageId" type="hidden" value={image.id} />
                  <button className="button button-ghost" type="submit">
                    {dictionary.admin.deleteImage}
                  </button>
                </form>
              </figure>
            ))
          ) : (
            <p className="muted-text">{dictionary.admin.noImagesYet}</p>
          )}
        </div>
      </section>

      <ConfirmForm
        className="danger-zone"
        confirmMessage={dictionary.admin.deleteCabinConfirm(cabin.name)}
        formAction={deleteCabinAction}
      >
        <input name="id" type="hidden" value={cabin.id} />
        <button className="button button-danger" type="submit">
          {dictionary.admin.deleteCabin}
        </button>
      </ConfirmForm>
    </article>
  );
}

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const language = await getPreferredLanguage();
  const dictionary = getDictionary(language);
  const admin = await requireAdmin();
  const cabins = await getAllCabins();
  const resolvedSearchParams = searchParams ? await searchParams : {};
  const message = getMessageValue(resolvedSearchParams.message);
  const error = getMessageValue(resolvedSearchParams.error);

  return (
    <main className="admin-shell">
      <div className="page-toolbar">
        <LanguageSwitcher label={dictionary.languageSwitcher.label} language={language} />
      </div>

      <header className="admin-header">
        <div>
          <p className="eyebrow">{dictionary.admin.eyebrow}</p>
          <h1>{dictionary.admin.title}</h1>
          <p className="admin-copy">
            {dictionary.admin.signedInAs(admin.name, admin.email)} {dictionary.admin.headerCopy}
          </p>
        </div>

        <div className="admin-header-actions">
          <Link className="button button-secondary" href="/">
            {dictionary.common.viewPublicSite}
          </Link>
          <form action={logoutAction}>
            <button className="button button-ghost" type="submit">
              {dictionary.common.logout}
            </button>
          </form>
        </div>
      </header>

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

      <section className="admin-card">
        <div className="section-heading section-heading-tight">
          <div>
            <p className="eyebrow">{dictionary.admin.newEyebrow}</p>
            <h2>{dictionary.admin.newTitle}</h2>
          </div>
          <p className="section-copy">{dictionary.admin.newCopy}</p>
        </div>

        <AdminCabinForm
          formAction={createCabinAction}
          language={language}
          submitLabel={dictionary.admin.createCabin}
          values={toCabinFormValues()}
        />
      </section>

      <section className="admin-list">
        <div className="section-heading section-heading-tight">
          <div>
            <p className="eyebrow">{dictionary.admin.existingEyebrow}</p>
            <h2>{dictionary.admin.existingTitle}</h2>
          </div>
          <p className="section-copy">{dictionary.admin.existingCopy}</p>
        </div>

        {cabins.length > 0 ? (
          cabins.map((cabin) => <CabinEditor cabin={cabin} key={cabin.id} language={language} />)
        ) : (
          <div className="empty-state">
            <h3>{dictionary.admin.emptyTitle}</h3>
            <p>{dictionary.admin.emptyBody}</p>
          </div>
        )}
      </section>
    </main>
  );
}
