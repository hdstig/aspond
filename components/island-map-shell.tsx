"use client";

import dynamic from "next/dynamic";

import { getDictionary, type AppLanguage } from "@/lib/i18n";
import type { CabinCard } from "@/lib/types";

export function IslandMapShell({
  cabins,
  language,
}: {
  cabins: CabinCard[];
  language: AppLanguage;
}) {
  const dictionary = getDictionary(language);
  const IslandMap = dynamic(() => import("@/components/island-map"), {
    ssr: false,
    loading: () => (
      <div className="map-loading">
        <h3>{dictionary.map.loadingTitle}</h3>
        <p>{dictionary.map.loadingBody}</p>
      </div>
    ),
  });

  return (
    <IslandMap cabins={cabins} language={language} />
  );
}
