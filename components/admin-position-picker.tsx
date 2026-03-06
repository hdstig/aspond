"use client";

import { useEffect, useRef } from "react";

import {
  divIcon,
  type LatLngExpression,
  type Marker as LeafletMarker,
} from "leaflet";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";

import { ASPOND_ZOOM } from "@/lib/site-config";

const adminMarkerIcon = divIcon({
  className: "admin-marker-shell",
  html: '<div class="admin-marker"></div>',
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

function ClickCapture({
  onSelect,
}: {
  onSelect: (latitude: number, longitude: number) => void;
}) {
  useMapEvents({
    click(event) {
      onSelect(event.latlng.lat, event.latlng.lng);
    },
  });

  return null;
}

function PositionSync({ position }: { position: LatLngExpression }) {
  const map = useMap();

  useEffect(() => {
    map.flyTo(position, Math.max(map.getZoom(), ASPOND_ZOOM), {
      animate: true,
      duration: 0.5,
    });
  }, [map, position]);

  return null;
}

export function AdminPositionPicker({
  latitude,
  longitude,
  onSelect,
}: {
  latitude: number;
  longitude: number;
  onSelect: (latitude: number, longitude: number) => void;
}) {
  const markerRef = useRef<LeafletMarker | null>(null);
  const position: LatLngExpression = [latitude, longitude];

  return (
    <MapContainer
      aria-label="Kart for posisjonsval. Du kan også skrive koordinatar manuelt i felta ved sida av kartet."
      center={position}
      className="admin-position-map"
      scrollWheelZoom
      zoom={ASPOND_ZOOM}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <ClickCapture onSelect={onSelect} />
      <PositionSync position={position} />
      <Marker
        draggable
        eventHandlers={{
          dragend: () => {
            const marker = markerRef.current;

            if (!marker) {
              return;
            }

            const nextPosition = marker.getLatLng();
            onSelect(nextPosition.lat, nextPosition.lng);
          },
        }}
        icon={adminMarkerIcon}
        position={position}
        ref={markerRef}
      />
    </MapContainer>
  );
}
