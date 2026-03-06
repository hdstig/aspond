import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { LanguageSwitcher } from "@/components/language-switcher";
import {
  getCabinDescription,
  getCabinPropertyInfo,
  getCabinShortDescription,
} from "@/lib/cabin-content";
import { getCabinBySlug } from "@/lib/data";
import { getDictionary } from "@/lib/i18n";
import { getPreferredLanguage } from "@/lib/i18n-server";

type CabinPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

function DetailPill({ children }: { children: React.ReactNode }) {
  return <span className="detail-pill">{children}</span>;
}

export default async function CabinPage({ params }: CabinPageProps) {
  const language = await getPreferredLanguage();
  const dictionary = getDictionary(language);
  const { slug } = await params;
  const cabin = await getCabinBySlug(slug);

  if (!cabin || !cabin.isPublished) {
    notFound();
  }

  const heroImage = cabin.images[0]?.src ?? "/demo/aspond-neset.svg";
  const heroAlt = cabin.images[0]?.altText ?? dictionary.common.imageOf(cabin.name);
  const shortDescription = getCabinShortDescription(cabin.shortDescription, language);
  const description = getCabinDescription(cabin.description, language);
  const propertyInfo = getCabinPropertyInfo(cabin.propertyInfo, language);

  return (
    <main className="detail-shell">
      <div className="detail-topbar">
        <Link className="text-link" href="/">
          {dictionary.common.backToMap}
        </Link>
        <LanguageSwitcher label={dictionary.languageSwitcher.label} language={language} />
      </div>

      <section className="detail-hero-card">
        <div className="detail-hero-copy">
          <p className="eyebrow">{dictionary.detail.eyebrow}</p>
          <h1>{cabin.name}</h1>
          <p className="detail-lead">{shortDescription}</p>
          <div className="detail-pill-row">
            {cabin.address ? <DetailPill>{cabin.address}</DetailPill> : null}
            {cabin.yearBuilt ? <DetailPill>{dictionary.common.built(cabin.yearBuilt)}</DetailPill> : null}
            {cabin.sleeps ? <DetailPill>{dictionary.common.sleeps(cabin.sleeps)}</DetailPill> : null}
            {cabin.areaSqm ? <DetailPill>{dictionary.common.area(cabin.areaSqm)}</DetailPill> : null}
          </div>
        </div>
        <div className="detail-hero-media">
          <Image
            alt={heroAlt}
            className="detail-hero-image"
            fill
            sizes="(max-width: 980px) 100vw, 42vw"
            src={heroImage}
            unoptimized
          />
        </div>
      </section>

      <section className="detail-grid">
        <article className="detail-card">
          <h2>{dictionary.detail.aboutCabinTitle}</h2>
          <p>{description}</p>
        </article>

        <article className="detail-card">
          <h2>{dictionary.detail.aboutPropertyTitle}</h2>
          <p>{propertyInfo}</p>
        </article>
      </section>

      <section className="gallery-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">{dictionary.detail.galleryEyebrow}</p>
            <h2>{dictionary.detail.galleryTitle}</h2>
          </div>
        </div>

        <div className="gallery-grid">
          {cabin.images.length > 0 ? (
            cabin.images.map((image) => (
              <figure className="gallery-card" key={image.id}>
                <Image
                  alt={image.altText}
                  className="gallery-image"
                  height={900}
                  src={image.src}
                  unoptimized
                  width={1200}
                />
                <figcaption>{image.caption ?? image.altText}</figcaption>
              </figure>
            ))
          ) : (
            <div className="empty-state">
              <h3>{dictionary.detail.noImagesTitle}</h3>
              <p>{dictionary.detail.noImagesBody}</p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
