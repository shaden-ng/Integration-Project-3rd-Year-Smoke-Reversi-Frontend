import type {Player} from "./Player.ts";
import type {CellValue, PlayerColor} from "./Game.ts";

export interface ReversiMatch {
    id: string;
    playerBlack: Player;
    playerWhite: Player;
    board: CellValue[][];
    status: 'InProgress' | 'Finished';
    currentPlayer: PlayerColor;
    validMoves: [number, number][];
}