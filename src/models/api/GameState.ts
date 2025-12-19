import type {BoardDto} from "../BoardDto.ts";

export type GameStatus = 'InProgress' | 'Finished';
export type DiscColor = 'BLACK' | 'WHITE';

// TODO: Add blackCount, whiteCount to avoid frontend calculation
// TODO: Add winner field when gameStatus is 'Finished' (e.g., winner: 'BLACK' | 'WHITE' | 'DRAW')
export interface GameState {
    gameId?: string;
    id?: string;
    boardDto: BoardDto;
    currentTurn: DiscColor;
    gameStatus: GameStatus;
}