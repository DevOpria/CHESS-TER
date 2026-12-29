import React from 'react';
import type { Color } from '@engine/types';

interface SvgProps {
  color: Color;
}

const fill = (c: Color) => (c === 'white' ? '#f8f8f8' : '#1b1b1b');
const stroke = (c: Color) => (c === 'white' ? '#1b1b1b' : '#f8f8f8');

export function KingSvg({ color }: SvgProps) {
  return (
    <svg viewBox="0 0 45 45" width="100%" height="100%" aria-hidden>
      <g fill={fill(color)} stroke={stroke(color)} strokeWidth="1.6" strokeLinejoin="round">
        <path d="M 22.5 11.6 V 6 M 19 8 H 26" strokeWidth="2.2" fill="none"/>
        <path d="M 22.5 11.6 A 4 4 0 0 1 26.5 15.6 V 18 L 30 22 H 15 L 18.5 18 V 15.6 A 4 4 0 0 1 22.5 11.6 Z" />
        <path d="M 11 34 H 34 V 37 H 11 Z" />
        <path d="M 13 30 C 13 26 16 23 22.5 23 C 29 23 32 26 32 30 V 34 H 13 Z" />
        <path d="M 15 30 L 18 27 M 30 30 L 27 27" fill="none" strokeWidth="1.2"/>
      </g>
    </svg>
  );
}

export function QueenSvg({ color }: SvgProps) {
  return (
    <svg viewBox="0 0 45 45" width="100%" height="100%" aria-hidden>
      <g fill={fill(color)} stroke={stroke(color)} strokeWidth="1.6" strokeLinejoin="round">
        <circle cx="7" cy="12" r="2.2" />
        <circle cx="14" cy="9" r="2.2" />
        <circle cx="22.5" cy="7" r="2.2" />
        <circle cx="31" cy="9" r="2.2" />
        <circle cx="38" cy="12" r="2.2" />
        <path d="M 7 12 L 11 27 H 34 L 38 12 L 31 20 L 22.5 9 L 14 20 Z" />
        <rect x="11" y="27" width="23" height="4" />
        <rect x="11" y="34" width="23" height="3" />
        <path d="M 11 31 H 34" />
      </g>
    </svg>
  );
}

export function RookSvg({ color }: SvgProps) {
  return (
    <svg viewBox="0 0 45 45" width="100%" height="100%" aria-hidden>
      <g fill={fill(color)} stroke={stroke(color)} strokeWidth="1.6" strokeLinejoin="round">
        <path d="M 11 7 H 16 V 11 H 19 V 7 H 26 V 11 H 29 V 7 H 34 V 15 L 31 18 V 29 L 34 32 V 37 H 11 V 32 L 14 29 V 18 L 11 15 Z" />
      </g>
    </svg>
  );
}

export function BishopSvg({ color }: SvgProps) {
  return (
    <svg viewBox="0 0 45 45" width="100%" height="100%" aria-hidden>
      <g fill={fill(color)} stroke={stroke(color)} strokeWidth="1.6" strokeLinejoin="round">
        <circle cx="22.5" cy="8" r="2.2" />
        <path d="M 22.5 10.5 C 14 18 12 24 14 28 H 31 C 33 24 31 18 22.5 10.5 Z" />
        <path d="M 22.5 14 V 22 M 19 18 H 26" fill="none" strokeWidth="1.2"/>
        <rect x="13" y="28" width="19" height="3" />
        <rect x="11" y="31" width="23" height="4" />
        <rect x="10" y="35" width="25" height="2" />
      </g>
    </svg>
  );
}

export function KnightSvg({ color }: SvgProps) {
  return (
    <svg viewBox="0 0 45 45" width="100%" height="100%" aria-hidden>
      <g
        fill={fill(color)}
        stroke={stroke(color)}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Классический конь Cburnett */}
        <path
          d="M 22,10 C 32.5,11 38.5,18 38,39 L 15,39 C 15,30 25,32.5 23,18"
        />
        <path
          d="M 24,18 C 24.38,20.91 18.45,25.37 16,27 C 13,29 13.18,31.34 11,31 C 9.958,30.06 12.41,27.96 11,28 C 10,28 11.19,29.23 10,30 C 9,30 5.997,31 6,26 C 6,24 12,14 12,14 C 12,14 13.89,12.1 14,10.5 C 13.27,9.506 13.5,8.5 13.5,7.5 C 14.5,6.5 16.5,10 16.5,10 L 18.5,10 C 18.5,10 19.28,8.008 21,7 C 22,7 22,10 22,10"
        />
        <path d="M 9.5 25.5 A 0.5 0.5 0 1 1 8.5,25.5 A 0.5 0.5 0 1 1 9.5 25.5 z" />
        <path d="M 15 15.5 A 0.5 1.5 0 1 1 14,15.5 A 0.5 1.5 0 1 1 15 15.5 z" transform="matrix(0.866,0.5,-0.5,0.866,9.693,-5.173)" />
      </g>
    </svg>
  );
}

export function PawnSvg({ color }: SvgProps) {
  return (
    <svg viewBox="0 0 45 45" width="100%" height="100%" aria-hidden>
      <g fill={fill(color)} stroke={stroke(color)} strokeWidth="1.6" strokeLinejoin="round">
        <circle cx="22.5" cy="13" r="5" />
        <path d="M 19 19 C 16 22 16 27 18 30 H 27 C 29 27 29 22 26 19 Z" />
        <rect x="13" y="30" width="19" height="3" />
        <rect x="11" y="33" width="23" height="4" />
      </g>
    </svg>
  );
}

export function GenericPieceSvg({ color, kind }: SvgProps & { kind: string }) {
  return (
    <svg viewBox="0 0 45 45" width="100%" height="100%" aria-hidden>
      <g fill={fill(color)} stroke={stroke(color)} strokeWidth="1.6">
        <circle cx="22.5" cy="22.5" r="12" />
        <text x="22.5" y="28" textAnchor="middle" fontSize="14" fill={stroke(color)} stroke="none">
          {kind[0]?.toUpperCase() ?? '?'}
        </text>
      </g>
    </svg>
  );
}