import Image from "next/image";
import Link from "next/link";

import { IslandMapShell } from "@/components/island-map-shell";
import { LanguageSwitcher } from "@/components/language-switcher";
import { getCabinShortDescription } from "@/lib/cabin-content";
import { getPublicCabins } from "@/lib/data";
import { getDictionary, type AppLanguage } from "@/lib/i18n";
import { getPreferredLanguage } from "@/lib/i18n-server";
import { SITE_TITLE } from "@/lib/site-config";
import type { CabinCard } from "@/lib/types";

function PublicCabinCard({
  cabin,
  language,
}: {
  cabin: CabinCard;
  language: AppLanguage;
}) {
  const dictionary = getDictionary(language);
  const shortDescription = getCabinShortDescription(cabin.shortDescription, language);

  return (
    <article className="catalog-card">
      <div className="catalog-image-wrap">
        <Image
          alt={cabin.images[0]?.altText ?? dictionary.common.imageOf(cabin.name)}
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
          {cabin.sleeps ? <span>{dictionary.common.sleeps(cabin.sleeps)}</span> : null}
          {cabin.areaSqm ? <span>{dictionary.common.area(cabin.areaSqm)}</span> : null}
          {cabin.yearBuilt ? <span>{dictionary.common.built(cabin.yearBuilt)}</span> : null}
        </div>
        <Link className="text-link" href={`/hytter/${cabin.slug}`}>
          {dictionary.common.readMore}
        </Link>
      </div>
    </article>
  );
}

export default async function HomePage() {
  const language = await getPreferredLanguage();
  const dictionary = getDictionary(language);
  const cabins = await getPublicCabins();
  const totalSleeps = cabins.reduce((sum, cabin) => sum + (cabin.sleeps ?? 0), 0);
  const cabinsWithImages = cabins.filter((cabin) => cabin.images.length > 0).length;

  return (
    <main className="page-shell">
      <div className="page-toolbar">
        <LanguageSwitcher
          label={dictionary.languageSwitcher.label}
          language={language}
        />
      </div>

      <section className="hero-section">
        <div className="hero-copy">
          <p className="eyebrow">{dictionary.home.overviewEyebrow}</p>
          <h1>{SITE_TITLE}</h1>
          <p className="hero-lead">{dictionary.home.heroLead}</p>
          <p className="hero-text">{dictionary.home.heroText}</p>
          <div className="hero-actions">
            <a className="button button-primary" href="#kartet">
              {dictionary.common.openMap}
            </a>
            <Link className="button button-secondary" href="/admin/login">
              {dictionary.common.admin}
            </Link>
          </div>
        </div>

        <div className="hero-panel">
          <div className="hero-stat">
            <span className="hero-stat-value">{cabins.length}</span>
            <span className="hero-stat-label">{dictionary.common.publishedCabinsLabel}</span>
          </div>
          <div className="hero-stat">
            <span className="hero-stat-value">{cabinsWithImages}</span>
            <span className="hero-stat-label">{dictionary.common.withImagesLabel}</span>
          </div>
          <div className="hero-stat">
            <span className="hero-stat-value">{dictionary.common.totalCapacityValue(totalSleeps)}</span>
            <span className="hero-stat-label">{dictionary.common.totalCapacityLabel}</span>
          </div>
          <p className="hero-note">{dictionary.home.heroNote}</p>
        </div>
      </section>

      <section className="overview-strip">
        <article className="overview-card">
          <h2>{dictionary.home.simpleTitle}</h2>
          <p>{dictionary.home.simpleBody}</p>
        </article>
        <article className="overview-card">
          <h2>{dictionary.home.adminTitle}</h2>
          <p>{dictionary.home.adminBody}</p>
        </article>
        <article className="overview-card">
          <h2>{dictionary.home.storageTitle}</h2>
          <p>{dictionary.home.storageBody}</p>
        </article>
      </section>

      <section className="map-section" id="kartet">
        <div className="section-heading">
          <div>
            <p className="eyebrow">{dictionary.home.mapEyebrow}</p>
            <h2>{dictionary.home.mapTitle}</h2>
          </div>
          <p className="section-copy">{dictionary.home.mapCopy}</p>
        </div>

        {cabins.length > 0 ? (
          <IslandMapShell cabins={cabins} language={language} />
        ) : (
          <div className="empty-state">
            <h3>{dictionary.home.mapEmptyTitle}</h3>
            <p>{dictionary.home.mapEmptyBody}</p>
          </div>
        )}
      </section>

      {cabins.length > 0 ? (
        <section className="catalog-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">{dictionary.home.catalogEyebrow}</p>
              <h2>{dictionary.home.catalogTitle}</h2>
            </div>
          </div>

          <div className="catalog-grid">
            {cabins.map((cabin) => (
              <PublicCabinCard cabin={cabin} key={cabin.id} language={language} />
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
