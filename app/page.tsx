import Image from "next/image";
import Link from "next/link";

import { IslandMapShell } from "@/components/island-map-shell";
import { getCabinShortDescription } from "@/lib/cabin-content";
import { getPublicCabins } from "@/lib/data";
import { SITE_TAGLINE, SITE_TITLE } from "@/lib/site-config";
import type { CabinCard } from "@/lib/types";

function formatCapacity(total: number) {
  return `${total} sengeplassar`;
}

function PublicCabinCard({ cabin }: { cabin: CabinCard }) {
  const shortDescription = getCabinShortDescription(cabin.shortDescription);

  return (
    <article className="catalog-card">
      <div className="catalog-image-wrap">
        <Image
          alt={cabin.images[0]?.altText ?? `Bilete av ${cabin.name}`}
          className="catalog-image"
          fill
          sizes="(max-width: 720px) 100vw, (max-width: 980px) 50vw, 33vw"
          src={cabin.images[0]?.src ?? "/demo/aspond-vika.svg"}
          unoptimized
        />
      </div>
      <div className="catalog-copy">
        <h3>{cabin.name}</h3>
        <p>{shortDescription}</p>
        <div className="catalog-meta">
          {cabin.sleeps ? <span>Plass til {cabin.sleeps}</span> : null}
          {cabin.areaSqm ? <span>{cabin.areaSqm} m2</span> : null}
          {cabin.yearBuilt ? <span>Bygd {cabin.yearBuilt}</span> : null}
        </div>
        <Link className="text-link" href={`/hytter/${cabin.slug}`}>
          Les meir
        </Link>
      </div>
    </article>
  );
}

export default async function HomePage() {
  const cabins = await getPublicCabins();
  const totalSleeps = cabins.reduce((sum, cabin) => sum + (cabin.sleeps ?? 0), 0);
  const cabinsWithImages = cabins.filter((cabin) => cabin.images.length > 0).length;

  return (
    <main className="page-shell">
      <section className="hero-section">
        <div className="hero-copy">
          <p className="eyebrow">Offentleg oversikt</p>
          <h1>{SITE_TITLE}</h1>
          <p className="hero-lead">{SITE_TAGLINE}</p>
          <p className="hero-text">
            Klikk på markørane i kartet for å opne informasjon om kvar hytte. Kvar hytte har eiga
            detaljside med tekst, eigedomsinformasjon og bilete.
          </p>
          <div className="hero-actions">
            <a className="button button-primary" href="#kartet">
              Opne kartet
            </a>
            <Link className="button button-secondary" href="/admin/login">
              Admin
            </Link>
          </div>
        </div>

        <div className="hero-panel">
          <div className="hero-stat">
            <span className="hero-stat-value">{cabins.length}</span>
            <span className="hero-stat-label">publiserte hytter</span>
          </div>
          <div className="hero-stat">
            <span className="hero-stat-value">{cabinsWithImages}</span>
            <span className="hero-stat-label">med bilete</span>
          </div>
          <div className="hero-stat">
            <span className="hero-stat-value">{formatCapacity(totalSleeps)}</span>
            <span className="hero-stat-label">samla kapasitet</span>
          </div>
          <p className="hero-note">
            Offentleg lesing krev ikkje innlogging. Redigering og opplasting er avgrensa til
            administratorar.
          </p>
        </div>
      </section>

      <section className="overview-strip">
        <article className="overview-card">
          <h2>Planlagt for enkel bruk</h2>
          <p>
            Kartet fungerer som hovudinngang, medan listene og detaljsidene gjer det lett å lese
            meir om kvar eigedom.
          </p>
        </article>
        <article className="overview-card">
          <h2>Adminområde</h2>
          <p>
            Administratorar kan registrere nye hytter, justere koordinatar, oppdatere tekst og
            laste opp lokale biletfiler.
          </p>
        </article>
        <article className="overview-card">
          <h2>Lokal lagring</h2>
          <p>
            Denne MVP-en lagrar data i SQLite og bilete i <code>public/uploads</code>, slik at det
            er enkelt å starte lokalt.
          </p>
        </article>
      </section>

      <section className="map-section" id="kartet">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Kart og informasjon</p>
            <h2>Hytter på Aspond</h2>
          </div>
          <p className="section-copy">
            Vel ein markør i kartet eller klikk på ei hytte i lista. Sidepanelet viser bilete,
            nøkkeldata og lenkje vidare til den fulle eigedomssida.
          </p>
        </div>

        {cabins.length > 0 ? (
          <IslandMapShell cabins={cabins} />
        ) : (
          <div className="empty-state">
            <h3>Ingen hytter er publiserte enno</h3>
            <p>Logg inn som admin for å leggje inn den første hytta.</p>
          </div>
        )}
      </section>

      {cabins.length > 0 ? (
        <section className="catalog-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Oversikt</p>
              <h2>Publiserte hytter</h2>
            </div>
          </div>

          <div className="catalog-grid">
            {cabins.map((cabin) => (
              <PublicCabinCard cabin={cabin} key={cabin.id} />
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
