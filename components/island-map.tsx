"use client";

import { useEffect, useState } from "react";

import Image from "next/image";
import Link from "next/link";
import { divIcon, type DivIcon, type LatLngExpression } from "leaflet";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";

import { getCabinPropertyInfo, getCabinShortDescription } from "@/lib/cabin-content";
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

export default function IslandMap({ cabins }: { cabins: CabinCard[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(cabins[0]?.id ?? null);
  const activeId = cabins.some((cabin) => cabin.id === selectedId) ? selectedId : cabins[0]?.id ?? null;
  const selectedCabin = cabins.find((cabin) => cabin.id === activeId) ?? cabins[0] ?? null;
  const center: LatLngExpression = [ASPOND_CENTER.lat, ASPOND_CENTER.lng];
  const selectedShortDescription = selectedCabin
    ? getCabinShortDescription(selectedCabin.shortDescription)
    : null;
  const selectedPropertyInfo = selectedCabin
    ? getCabinPropertyInfo(selectedCabin.propertyInfo)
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
                {getCabinShortDescription(cabin.shortDescription)}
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
                alt={selectedCabin.images[0]?.altText ?? `Bilete av ${selectedCabin.name}`}
                className="info-panel-image"
                fill
                sizes="(max-width: 980px) 100vw, 32vw"
                src={selectedCabin.images[0]?.src ?? "/demo/aspond-sundet.svg"}
                unoptimized
              />
            </div>

            <div className="info-panel-copy">
              <p className="eyebrow">Vald hytte</p>
              <h3>{selectedCabin.name}</h3>
              <p>{selectedShortDescription}</p>

              <div className="detail-pill-row">
                {selectedCabin.yearBuilt ? <CabinStat>Bygd {selectedCabin.yearBuilt}</CabinStat> : null}
                {selectedCabin.sleeps ? <CabinStat>Plass til {selectedCabin.sleeps}</CabinStat> : null}
                {selectedCabin.areaSqm ? <CabinStat>{selectedCabin.areaSqm} m2</CabinStat> : null}
              </div>

              <p className="info-panel-text">{selectedPropertyInfo}</p>

              <Link className="text-link" href={`/hytter/${selectedCabin.slug}`}>
                Opne detaljside
              </Link>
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
                  <small>{cabin.address ?? "Aspond"}</small>
                </button>
              ))}
            </div>
          </>
        ) : (
          <div className="empty-state">
            <h3>Ingen hytter å vise</h3>
            <p>Legg inn hytter i adminområdet for å fylle kartet.</p>
          </div>
        )}
      </aside>
    </div>
  );
}
