"use client";

import { useSearchParams } from "next/navigation";
import Configurator from "./Configurator";

export default function ConfiguratorFromParams({ mode }: { mode: "envase" | "refill" }) {
  const sp = useSearchParams();
  const tipo = sp.get("tipo") ?? undefined;
  const aroma = sp.get("aroma") ?? undefined;
  return <Configurator key={`${tipo}-${aroma}`} mode={mode} initialType={tipo} initialAroma={aroma} />;
}
