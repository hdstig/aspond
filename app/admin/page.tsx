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
import { requireAdmin } from "@/lib/auth";
import { toCabinFormValues } from "@/lib/cabin-form";
import { getAllCabins } from "@/lib/data";

type AdminPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

function getMessageValue(value: string | string[] | undefined) {
  return typeof value === "string" ? value : null;
}

function CabinEditor({ cabin }: { cabin: CabinCard }) {
  const values = toCabinFormValues(cabin);

  return (
    <article className="admin-card">
      <div className="admin-card-head">
        <div>
          <h2>{cabin.name}</h2>
          <p>{cabin.slug}</p>
        </div>
        <div className="status-chip">{cabin.isPublished ? "Publisert" : "Kladd"}</div>
      </div>

      <AdminCabinForm formAction={updateCabinAction} submitLabel="Lagre endringar" values={values} />

      <section className="image-admin-section">
        <div className="section-heading section-heading-tight">
          <div>
            <p className="eyebrow">Bilete</p>
            <h3>Galleri</h3>
          </div>
        </div>

        <form action={uploadCabinImageAction} className="image-upload-form">
          <input name="cabinId" type="hidden" value={cabin.id} />
          <label className="field">
            <span className="field-label">
              Biletfil <span aria-hidden="true" className="required-mark">*</span>
              <span className="sr-only"> påkravd</span>
            </span>
            <input accept="image/*" name="image" required type="file" />
          </label>
          <label className="field">
            <span className="field-label">
              Alt-tekst <span aria-hidden="true" className="required-mark">*</span>
              <span className="sr-only"> påkravd</span>
            </span>
            <input name="altText" required type="text" />
          </label>
          <label className="field field-full">
            <span className="field-label">Bilettekst</span>
            <input name="caption" type="text" />
          </label>
          <button className="button button-secondary" type="submit">
            Last opp bilete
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
                  <span>{image.caption ?? "Ingen bilettekst"}</span>
                </figcaption>
                <form action={deleteCabinImageAction}>
                  <input name="imageId" type="hidden" value={image.id} />
                  <button className="button button-ghost" type="submit">
                    Slett bilete
                  </button>
                </form>
              </figure>
            ))
          ) : (
            <p className="muted-text">Ingen bilete lasta opp enno.</p>
          )}
        </div>
      </section>

      <ConfirmForm
        className="danger-zone"
        confirmMessage={`Er du sikker på at du vil slette hytta "${cabin.name}"? Dette kan ikkje angrast.`}
        formAction={deleteCabinAction}
      >
        <input name="id" type="hidden" value={cabin.id} />
        <button className="button button-danger" type="submit">
          Slett hytte
        </button>
      </ConfirmForm>
    </article>
  );
}

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const admin = await requireAdmin();
  const cabins = await getAllCabins();
  const resolvedSearchParams = searchParams ? await searchParams : {};
  const message = getMessageValue(resolvedSearchParams.message);
  const error = getMessageValue(resolvedSearchParams.error);

  return (
    <main className="admin-shell">
      <header className="admin-header">
        <div>
          <p className="eyebrow">Adminområde</p>
          <h1>Hytter på Aspond</h1>
          <p className="admin-copy">
            Innlogga som {admin.name} ({admin.email}). Her kan du leggje til hytter, justere
            koordinatar, søkje opp adresser og administrere bilete.
          </p>
        </div>

        <div className="admin-header-actions">
          <Link className="button button-secondary" href="/">
            Sjå offentleg side
          </Link>
          <form action={logoutAction}>
            <button className="button button-ghost" type="submit">
              Logg ut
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
            <p className="eyebrow">Ny registrering</p>
            <h2>Legg til ny hytte</h2>
          </div>
          <p className="section-copy">
            Berre hyttenamn, slug og posisjon er påkravde. Andre felt kan fyllast ut seinare.
          </p>
        </div>

        <AdminCabinForm
          formAction={createCabinAction}
          submitLabel="Opprett hytte"
          values={toCabinFormValues()}
        />
      </section>

      <section className="admin-list">
        <div className="section-heading section-heading-tight">
          <div>
            <p className="eyebrow">Eksisterande innhald</p>
            <h2>Rediger hytter</h2>
          </div>
          <p className="section-copy">
            Endringar vert lagra direkte i databasen. Lokalt opplasta bilete vert lagt i{" "}
            <code>public/uploads</code>.
          </p>
        </div>

        {cabins.length > 0 ? (
          cabins.map((cabin) => <CabinEditor cabin={cabin} key={cabin.id} />)
        ) : (
          <div className="empty-state">
            <h3>Ingen hytter registrerte enno</h3>
            <p>Bruk skjemaet over for å opprette den første hytta.</p>
          </div>
        )}
      </section>
    </main>
  );
}
