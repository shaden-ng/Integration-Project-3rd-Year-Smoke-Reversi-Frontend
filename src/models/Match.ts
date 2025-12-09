import type {Player} from "./Player.ts";

type CellValue = 'black' | 'white' | null;
type GameStatus = 'InProgress' | 'Finished';

interface ReversiMatch {
    id: string;
    playerBlack: Player;
    playerWhite: Player;
    board: CellValue[][];
    status: GameStatus;
    currentPlayer: 'black' | 'white';
    validMoves: [number, number][];
}