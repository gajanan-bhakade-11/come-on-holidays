import { useMemo, useState } from "react";
import { geoNaturalEarth1, geoPath, geoGraticule10 } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import worldAtlas from "world-atlas/countries-110m.json";
import { MapPin, Sparkles } from "lucide-react";
import type { DestinationAttraction } from "@shared/types";

interface Props {
  name: string;
  region: "india" | "international";
  centerCoords: [number, number] | null;
  attractions: DestinationAttraction[];
}

const W = 760;
const H = 360;

export function DestinationMiniMap({ name, region, centerCoords, attractions }: Props) {
  const validPins = useMemo(
    () => attractions.filter((a) => Array.isArray(a.coords) && a.coords.length === 2),
    [attractions]
  );

  const [selectedIdx, setSelectedIdx] = useState(0);

  const fallbackCenter: [number, number] = centerCoords || (validPins[0]?.coords as [number, number]) || (region === "india" ? [79, 22] : [20, 20]);

  // Smart scale tailored to geographic span of attraction pins
  const scale = useMemo(() => {
    if (name.toLowerCase().includes("europe")) return 760;
    if (name.toLowerCase().includes("africa")) return 420;
    if (name.toLowerCase().includes("australia")) return 520;
    if (name.toLowerCase().includes("india") || region === "india") return 980;
    if (name.toLowerCase().includes("switzerland")) return 2200;
    if (name.toLowerCase().includes("japan")) return 1100;
    if (name.toLowerCase().includes("singapore") || name.toLowerCase().includes("maldives") || name.toLowerCase().includes("dubai")) return 1600;
    return 950;
  }, [name, region]);

  const features = useMemo(() => {
    const topo = worldAtlas as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>;
    return feature(topo, topo.objects.countries).features.filter((f) => f.properties?.name !== "Antarctica");
  }, []);

  const projection = useMemo(
    () => geoNaturalEarth1().center(fallbackCenter).scale(scale).translate([W / 2, H / 2]),
    [fallbackCenter, scale]
  );
  const pathGen = useMemo(() => geoPath(projection), [projection]);
  const graticule = useMemo(() => pathGen(geoGraticule10()) || "", [pathGen]);

  const activePin = validPins[selectedIdx] || validPins[0];

  return (
    <div className="overflow-hidden rounded-3xl border border-[#1E375D] bg-[#0B1B32] shadow-xl">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="relative lg:col-span-8">
          <svg viewBox={`0 0 ${W} ${H}`} className="block h-full w-full select-none" role="img" aria-label={`Interactive map of ${name} attractions`}>
            <rect x="0" y="0" width={W} height={H} fill="#081526" />
            <path d={graticule} fill="none" stroke="rgba(200,164,93,0.08)" strokeWidth="0.6" />
            <g>
              {features.map((f, i) => {
                const d = pathGen(f);
                if (!d) return null;
                return <path key={i} d={d} fill="#1B3252" stroke="#0B1B32" strokeWidth="0.7" />;
              })}
            </g>

            {/* Primary hub pin */}
            {(() => {
              const p = projection(fallbackCenter);
              if (!p) return null;
              return (
                <circle cx={p[0]} cy={p[1]} r="16" fill="#C8A45D" opacity="0.12" />
              );
            })()}

            {/* Attraction markers */}
            <g>
              {validPins.map((pin, idx) => {
                const proj = projection(pin.coords as [number, number]);
                if (!proj) return null;
                const [cx, cy] = proj;
                const isSelected = idx === selectedIdx;
                return (
                  <g
                    key={pin.name}
                    transform={`translate(${cx}, ${cy})`}
                    onClick={() => setSelectedIdx(idx)}
                    className="cursor-pointer"
                  >
                    {isSelected && (
                      <circle r="12" fill="none" stroke="#E6D3A7" strokeWidth="1.5">
                        <animate attributeName="r" from="6" to="16" dur="1.7s" repeatCount="indefinite" />
                        <animate attributeName="opacity" from="0.9" to="0" dur="1.7s" repeatCount="indefinite" />
                      </circle>
                    )}
                    <circle r={isSelected ? 7 : 5} fill={isSelected ? "#FAF8F4" : "#C8A45D"} stroke="#0B1B32" strokeWidth="2" />
                    <text
                      y={-11}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="700"
                      fill="#FAF8F4"
                      stroke="#0B1B32"
                      strokeWidth="3"
                      paintOrder="stroke"
                    >
                      {idx + 1}. {pin.name.split("&")[0].trim()}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>
        </div>

        <div className="flex flex-col justify-between border-t border-white/10 bg-[#102442] p-5 text-[#FAF8F4] lg:col-span-4 lg:border-l lg:border-t-0">
          <div>
            <p className="eyebrow-light inline-flex items-center gap-1.5">
              <Sparkles className="h-3 w-3 text-[#C8A45D]" /> Key Sightseeing Points
            </p>
            <div className="mt-3 space-y-1.5">
              {validPins.map((pin, idx) => (
                <button
                  key={pin.name}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium transition cursor-pointer ${
                    idx === selectedIdx
                      ? "bg-[#C8A45D] text-[#0B1B32] font-semibold"
                      : "text-[#FAF8F4]/80 hover:bg-white/10"
                  }`}
                >
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{pin.name}</span>
                </button>
              ))}
            </div>
          </div>

          {activePin && (
            <div className="mt-4 rounded-2xl border border-white/12 bg-[#0B1B32]/70 p-3.5 text-xs">
              <p className="font-serif text-lg font-semibold text-[#C8A45D]">{activePin.name}</p>
              <p className="text-[0.66rem] uppercase tracking-wider text-[#FAF8F4]/60">{activePin.location}</p>
              <p className="mt-1.5 leading-relaxed text-[#FAF8F4]/80">{activePin.description}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
