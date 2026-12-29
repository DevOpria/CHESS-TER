import React from 'react';
import type { Piece as PieceModel } from '@engine/types';
import {
  KingSvg, QueenSvg, RookSvg, BishopSvg, KnightSvg, PawnSvg, GenericPieceSvg,
} from './pieceSvgs';

export function PieceView({ piece }: { piece: PieceModel }) {
  switch (piece.kind) {
    case 'king': return <KingSvg color={piece.color} />;
    case 'queen': return <QueenSvg color={piece.color} />;
    case 'rook': return <RookSvg color={piece.color} />;
    case 'bishop': return <BishopSvg color={piece.color} />;
    case 'knight': return <KnightSvg color={piece.color} />;
    case 'pawn': return <PawnSvg color={piece.color} />;
    default: return <GenericPieceSvg color={piece.color} kind={piece.kind} />;
  }
}