"use client";

import { useEffect, useState } from "react";

import Image from "next/image";
import { divIcon, type DivIcon, type LatLngExpression } from "leaflet";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";

import { getCabinPropertyInfo, getCabinShortDescription } from "@/lib/cabin-content";
import { getDictionary, type AppLanguage } from "@/lib/i18n";
import { ASPOND_CENTER, ASPOND_ZOOM } from "@/lib/site-config";
import type { CabinCard } from "@/lib/types";

function markerIcon(active: boolean, index: number): DivIcon {
  return divIcon({
    className: "cabin-marker-shell",
    html: `<div class="cabin-marker${active ? " is-active" : ""}">${index + 1}</div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -30],
  });
}

function MapViewportSync({ selectedCabin }: { selectedCabin: CabinCard | null }) {
  const map = useMap();

  useEffect(() => {
    if (!selectedCabin) {
      return;
    }

    map.flyTo([selectedCabin.latitude, selectedCabin.longitude], Math.max(map.getZoom(), 16), {
      duration: 0.8,
    });
  }, [map, selectedCabin]);

  return null;
}

function CabinStat({ children }: { children: React.ReactNode }) {
  return <span className="detail-pill">{children}</span>;
}

export default function IslandMap({
  cabins,
  language,
}: {
  cabins: CabinCard[];
  language: AppLanguage;
}) {
  const dictionary = getDictionary(language);
  const [selectedId, setSelectedId] = useState<string | null>(cabins[0]?.id ?? null);
  const activeId = cabins.some((cabin) => cabin.id === selectedId) ? selectedId : cabins[0]?.id ?? null;
  const selectedCabin = cabins.find((cabin) => cabin.id === activeId) ?? cabins[0] ?? null;
  const center: LatLngExpression = [ASPOND_CENTER.lat, ASPOND_CENTER.lng];
  const selectedShortDescription = selectedCabin
    ? getCabinShortDescription(selectedCabin.shortDescription, language)
    : null;
  const selectedPropertyInfo = selectedCabin
    ? getCabinPropertyInfo(selectedCabin.propertyInfo, language)
    : null;

  return (
    <div className="island-layout">
      <div className="map-frame">
        <MapContainer center={center} className="leaflet-map" scrollWheelZoom zoom={ASPOND_ZOOM}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MapViewportSync selectedCabin={selectedCabin} />

          {cabins.map((cabin, index) => (
            <Marker
              eventHandlers={{
                click: () => setSelectedId(cabin.id),
              }}
              icon={markerIcon(cabin.id === activeId, index)}
              key={cabin.id}
              position={[cabin.latitude, cabin.longitude]}
            >
              <Popup>
                <strong>{cabin.name}</strong>
                <br />
                {getCabinShortDescription(cabin.shortDescription, language)}
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      <aside className="info-panel">
        {selectedCabin ? (
          <>
            <div className="info-panel-image-wrap">
              <Image
                alt={selectedCabin.images[0]?.altText ?? dictionary.common.imageOf(selectedCabin.name)}
                className="info-panel-image"
                fill
                sizes="(max-width: 980px) 100vw, 32vw"
                src={selectedCabin.images[0]?.src ?? "/demo/aspond-sundet.svg"}
                unoptimized
              />
            </div>

            <div className="info-panel-copy">
              <p className="eyebrow">{dictionary.map.selectedCabinEyebrow}</p>
              <h3>{selectedCabin.name}</h3>
              <p>{selectedShortDescription}</p>

              <div className="detail-pill-row">
                {selectedCabin.yearBuilt ? (
                  <CabinStat>{dictionary.common.built(selectedCabin.yearBuilt)}</CabinStat>
                ) : null}
                {selectedCabin.sleeps ? (
                  <CabinStat>{dictionary.common.sleeps(selectedCabin.sleeps)}</CabinStat>
                ) : null}
                {selectedCabin.areaSqm ? (
                  <CabinStat>{dictionary.common.area(selectedCabin.areaSqm)}</CabinStat>
                ) : null}
              </div>

              <p className="info-panel-text">{selectedPropertyInfo}</p>

              <a className="text-link info-panel-link" href={`/hytter/${selectedCabin.slug}`}>
                {dictionary.common.openDetailPage}
              </a>
            </div>

            <div className="mini-list">
              {cabins.map((cabin) => (
                <button
                  className={`mini-list-item${cabin.id === selectedCabin.id ? " is-selected" : ""}`}
                  key={cabin.id}
                  onClick={() => setSelectedId(cabin.id)}
                  type="button"
                >
                  <span>{cabin.name}</span>
                  <small>{cabin.address ?? dictionary.common.addressFallback}</small>
                </button>
              ))}
            </div>
          </>
        ) : (
          <div className="empty-state">
            <h3>{dictionary.map.noCabinsTitle}</h3>
            <p>{dictionary.map.noCabinsBody}</p>
          </div>
        )}
      </aside>
    </div>
  );
}
