"use client";

import dynamic from "next/dynamic";

import type { CabinCard } from "@/lib/types";

const IslandMap = dynamic(() => import("@/components/island-map"), {
  ssr: false,
  loading: () => (
    <div className="map-loading">
      <h3>Kartet lastar</h3>
      <p>Markerane og sidepanelet kjem straks til syne.</p>
    </div>
  ),
});

export function IslandMapShell({ cabins }: { cabins: CabinCard[] }) {
  return <IslandMap cabins={cabins} />;
}
