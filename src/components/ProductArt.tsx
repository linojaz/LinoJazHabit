// Ilustración de producto mientras no se migran las fotos de Tiendanube.
import type { Kind } from "@/lib/store";

const SWATCH: Record<string, string> = {
  negro: "#2d2620", "visón": "#a08d7a", vison: "#a08d7a", chocolate: "#5a4030", gris: "#9a9894", blanco: "#f4f1ea",
  "zig zag beige y blanco": "#d9c9b0", "zig zag beige & blanco": "#d9c9b0", "pana arcilla": "#a9674b", "pana gris": "#8d8a84",
  "tusor gris": "#a3a19b", azul: "#5d7490",
};

export function swatch(value: string) {
  return SWATCH[value.toLowerCase()] ?? null;
}

export default function ProductArt({ kind, tone = "#e6dfd3", color, label, view = 0 }: { kind?: Kind | string; tone?: string; color?: string; label?: string; view?: number }) {
  const ink = "#2d2620";
  const fill = color ?? "#b5a48f";
  const scale = view === 1 ? 1.35 : 1;
  const ty = view === 1 ? -40 : 0;
  return (
    <svg viewBox="0 0 400 400" role="img" aria-label={label ?? "Ilustración del producto"} style={{ width: "100%", height: "100%", display: "block", background: view === 2 ? "#3c4534" : tone }}>
      <g transform={`translate(${200 - 200 * scale} ${200 - 200 * scale + ty}) scale(${scale})`} fill="none" stroke={view === 2 ? "#f0ede2" : ink} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="200" cy="318" rx="120" ry="10" fill={view === 2 ? "rgba(240,237,226,.12)" : "rgba(45,38,32,.08)"} stroke="none" />
        {kind === "vela" && (
          <g>
            <rect x="140" y="170" width="120" height="146" rx="10" fill="#c98f4f" fillOpacity=".55" />
            <rect x="136" y="150" width="128" height="26" rx="4" fill="#6b4a32" />
            <rect x="160" y="212" width="80" height="56" fill="#f0ede2" />
            <path d="M172 232h56M180 248h40" />
          </g>
        )}
        {kind === "difusor" && (
          <g>
            <path d="M200 140 L150 40 M200 140 L190 30 M200 140 L232 36 M200 140 L262 58" stroke={view === 2 ? "#f0ede2" : ink} />
            <path d="M178 150h44v26c0 0 46 18 46 60v80H132v-80c0-42 46-60 46-60z" fill="#b8865a" fillOpacity=".55" />
            <rect x="182" y="132" width="36" height="20" fill={ink} />
            <rect x="158" y="230" width="84" height="50" fill="#f0ede2" />
            <path d="M172 250h56M180 264h40" />
          </g>
        )}
        {kind === "spray" && (
          <g>
            <path d="M176 120h40l26 18-6 10h-22v18h-38z" fill={ink} />
            <rect x="150" y="166" width="100" height="150" rx="14" fill="#8e8a82" fillOpacity=".5" />
            <rect x="166" y="210" width="68" height="60" fill="#f0ede2" />
            <path d="M178 232h44M184 248h32" />
          </g>
        )}
        {kind === "manta" && (
          <g>
            <path d="M110 120h180v150c-30 20-150 20-180 0z" fill={fill} />
            <path d="M110 150h180M110 180h180M110 210h180M110 240h180" strokeOpacity=".45" />
            <path d="M120 276v22M140 280v22M160 282v22M180 283v22M200 283v22M220 283v22M240 282v22M260 280v22M280 276v22" />
          </g>
        )}
        {kind === "cesta" && (
          <g>
            <path d="M110 190h180l-18 120H128z" fill={fill} />
            <path d="M114 210h172M118 232h164M121 254h158M124 276h152M127 298h146" strokeOpacity=".5" />
            <ellipse cx="200" cy="190" rx="90" ry="14" fill={fill} />
          </g>
        )}
        {kind === "bandeja" && (
          <g>
            <ellipse cx="200" cy="250" rx="130" ry="44" fill={fill} />
            <ellipse cx="200" cy="240" rx="110" ry="34" fill="#f0ede2" fillOpacity=".35" />
            <ellipse cx="200" cy="240" rx="90" ry="26" strokeOpacity=".45" />
            <ellipse cx="200" cy="240" rx="66" ry="18" strokeOpacity=".45" />
          </g>
        )}
        {kind === "yeso" && (
          <g>
            <path d="M110 230l90-40 90 40-90 40z" fill="#f7f5f0" />
            <path d="M110 230v18l90 40 90-40v-18" fill="#e2ddd3" />
          </g>
        )}
        {kind === "cuadro" && (
          <g>
            <rect x="110" y="60" width="180" height="230" fill="#f7f5f0" />
            <path d="M130 100c40 0 40 60 80 60s40-60 60-60M130 170c40 0 40 60 80 60s40-60 60-60M130 240c30 0 50 30 70 30" strokeOpacity=".6" />
          </g>
        )}
        {kind === "set" && (
          <g>
            <rect x="90" y="170" width="220" height="146" fill="#f0ede2" />
            <path d="M90 170l20-30h180l20 30" fill="#d6cec1" />
            <path d="M200 140v176M90 230h220" stroke="#80412a" strokeWidth="5" />
            <path d="M200 140c-20-30-50-20-36 0M200 140c20-30 50-20 36 0" stroke="#80412a" strokeWidth="4" />
          </g>
        )}
        {(kind === "servicio" || !kind) && (
          <g>
            <rect x="130" y="150" width="140" height="100" fill="#f0ede2" />
            <path d="M130 150l70 56 70-56" />
          </g>
        )}
      </g>
    </svg>
  );
}
