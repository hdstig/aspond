import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  getCabinDescription,
  getCabinPropertyInfo,
  getCabinShortDescription,
} from "@/lib/cabin-content";
import { getCabinBySlug } from "@/lib/data";

type CabinPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

function DetailPill({ children }: { children: React.ReactNode }) {
  return <span className="detail-pill">{children}</span>;
}

export default async function CabinPage({ params }: CabinPageProps) {
  const { slug } = await params;
  const cabin = await getCabinBySlug(slug);

  if (!cabin || !cabin.isPublished) {
    notFound();
  }

  const heroImage = cabin.images[0]?.src ?? "/demo/aspond-neset.svg";
  const heroAlt = cabin.images[0]?.altText ?? `Bilete av ${cabin.name}`;
  const shortDescription = getCabinShortDescription(cabin.shortDescription);
  const description = getCabinDescription(cabin.description);
  const propertyInfo = getCabinPropertyInfo(cabin.propertyInfo);

  return (
    <main className="detail-shell">
      <div className="detail-topbar">
        <Link className="text-link" href="/">
          Tilbake til kartet
        </Link>
      </div>

      <section className="detail-hero-card">
        <div className="detail-hero-copy">
          <p className="eyebrow">Hytte og eigedom</p>
          <h1>{cabin.name}</h1>
          <p className="detail-lead">{shortDescription}</p>
          <div className="detail-pill-row">
            {cabin.address ? <DetailPill>{cabin.address}</DetailPill> : null}
            {cabin.yearBuilt ? <DetailPill>Bygd {cabin.yearBuilt}</DetailPill> : null}
            {cabin.sleeps ? <DetailPill>Plass til {cabin.sleeps}</DetailPill> : null}
            {cabin.areaSqm ? <DetailPill>{cabin.areaSqm} m2</DetailPill> : null}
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
          <h2>Om hytta</h2>
          <p>{description}</p>
        </article>

        <article className="detail-card">
          <h2>Om eigedomen</h2>
          <p>{propertyInfo}</p>
        </article>
      </section>

      <section className="gallery-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Galleri</p>
            <h2>Bilete frå hytta</h2>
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
              <h3>Ingen bilete enno</h3>
              <p>Administrator kan laste opp bilete frå adminområdet.</p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
