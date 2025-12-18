import type {Player} from "./Player.ts";
import type {GameStatus} from "./api/GameState.ts";

export type CellValue = 'black' | 'white' | null;

export interface Match {
    id: string;
    playerBlack: Player;
    playerWhite: Player;
    board: CellValue[][];
    status: GameStatus;
    currentPlayer: 'black' | 'white';
    validMoves: [number, number][];
}