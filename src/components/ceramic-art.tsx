import { useId } from "react";

import type { ArtSpec } from "@/domain/types";

export function CeramicArt({
  art,
  alt,
  className,
  decorative = false,
}: {
  art: ArtSpec;
  alt: string;
  className?: string;
  decorative?: boolean;
}) {
  const id = useId().replace(/:/g, "");
  const fill = `url(#${id}b)`;
  const { c1, c2, bg, kind, label } = art;

  return (
    <svg
      viewBox="0 0 400 320"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      focusable="false"
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : alt}
      aria-hidden={decorative ? true : undefined}
    >
      <defs>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={c2} />
          <stop offset="0.35" stopColor={c1} />
          <stop offset="0.6" stopColor={c1} />
          <stop offset="1" stopColor={c2} />
        </linearGradient>
        <radialGradient id={`${id}l`} cx="0.3" cy="0.2" r="0.9">
          <stop offset="0" stopColor="rgba(255,255,255,.55)" />
          <stop offset="1" stopColor="rgba(255,255,255,0)" />
        </radialGradient>
      </defs>
      <rect width="400" height="320" fill={bg} />
      <rect width="400" height="320" fill={`url(#${id}l)`} />
      <rect y="262" width="400" height="58" fill="rgba(0,0,0,.06)" />
      <ellipse cx="200" cy="264" rx={kind === "bowl" || kind === "plate" ? 130 : 95} ry="10" fill="rgba(0,0,0,.18)" />
      {kind === "jar" ? (
        <>
          <path
            d="M150 70 C150 95 120 100 115 130 C105 190 120 250 200 262 C280 250 295 190 285 130 C280 100 250 95 250 70 Z"
            fill={fill}
          />
          <ellipse cx="200" cy="70" rx="50" ry="10" fill={c2} />
          <ellipse cx="200" cy="70" rx="40" ry="6" fill="#3a2418" />
        </>
      ) : null}
      {kind === "tall" ? (
        <>
          <path
            d="M175 40 C175 70 160 80 158 120 C150 200 140 240 170 262 L230 262 C260 240 250 200 242 120 C240 80 225 70 225 40 Z"
            fill={fill}
          />
          <ellipse cx="200" cy="40" rx="25" ry="6" fill="#3a2418" />
        </>
      ) : null}
      {kind === "bowl" ? (
        <>
          <path d="M95 150 C100 230 150 262 200 262 C250 262 300 230 305 150 Z" fill={fill} />
          <ellipse cx="200" cy="150" rx="105" ry="18" fill={c2} />
          <ellipse cx="200" cy="152" rx="92" ry="12" fill="#3a2418" opacity="0.6" />
        </>
      ) : null}
      {kind === "candle" ? (
        <>
          <rect x="130" y="120" width="140" height="142" rx="10" fill={fill} />
          <ellipse cx="200" cy="120" rx="70" ry="12" fill="#f3ead9" />
          <ellipse cx="200" cy="120" rx="58" ry="8" fill="#e8dcc4" />
          <rect x="198" y="96" width="4" height="22" fill="#2b2b2b" />
          <path d="M200 70 C210 84 208 94 200 98 C192 94 190 84 200 70Z" fill="#f2b84b" />
          <rect x="150" y="175" width="100" height="44" fill="#f3ead9" opacity="0.9" />
          <text x="200" y="196" textAnchor="middle" fontFamily="Georgia, serif" fontSize="14" fill="#24352B">
            Terre & Mèche
          </text>
          <text x="200" y="212" textAnchor="middle" fontFamily="Manrope, sans-serif" fontSize="8" letterSpacing="1.5" fill="#24352B">
            {label ?? "CIRE"}
          </text>
        </>
      ) : null}
      {kind === "plate" ? (
        <>
          <ellipse cx="200" cy="198" rx="132" ry="34" fill={c2} />
          <ellipse cx="200" cy="186" rx="112" ry="26" fill={fill} />
          <ellipse cx="200" cy="180" rx="78" ry="14" fill="#3a2418" opacity="0.35" />
        </>
      ) : null}
      {kind === "pitcher" ? (
        <>
          <path
            d="M168 78 C168 108 150 120 148 156 C140 214 136 240 172 258 L246 258 C284 238 272 204 262 156 C258 120 242 108 240 78 Z"
            fill={fill}
          />
          <ellipse cx="204" cy="78" rx="36" ry="8" fill="#3a2418" />
          <path d="M236 96 C274 102 292 118 278 132 C262 116 246 112 236 106 Z" fill={c2} />
          <path d="M154 128 C118 124 112 176 132 204" fill="none" stroke={c2} strokeWidth="12" strokeLinecap="round" />
        </>
      ) : null}
      {kind === "box" ? (
        <>
          <rect x="112" y="132" width="176" height="112" rx="4" fill={fill} />
          <path d="M104 132 L200 108 L296 132 L200 150 Z" fill={c2} />
          <rect x="196" y="132" width="8" height="112" fill="#efe7dc" opacity="0.45" />
          <text x="200" y="196" textAnchor="middle" fontFamily="Georgia, serif" fontSize="16" fill="#24352B">
            {label ?? "Terre & Mèche"}
          </text>
        </>
      ) : null}
    </svg>
  );
}
