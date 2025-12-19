import type {Player} from "./Player.ts";

export type CellValue = 'black' | 'white' | null;
export type MatchStatus = 'InProgress' | 'Finished';

export interface Match {
    id: string;
    playerBlack: Player;
    playerWhite: Player;
    boardDto: CellValue[][];
    status: MatchStatus;
    currentPlayer: 'black' | 'white';
    validMoves: [number, number][];
}