import type {Player} from "./Player.ts";

export type CellValue = 'black' | 'white' | null;

export type GameStatus = 'InProgress' | 'Finished';

export interface ReversiMatch {
    id: string;
    playerBlack: Player;
    playerWhite: Player;
    board: CellValue[][];
    status: GameStatus;
    currentPlayer: 'black' | 'white';
    validMoves: [number, number][];
}