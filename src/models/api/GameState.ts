import type {BoardDto} from "../BoardDto.ts";

export type GameStatus = 'InProgress' | 'Finished';
export type DiscColor = 'BLACK' | 'WHITE';

export interface GameState {
    gameId?: string;
    id?: string;
    boardDto: BoardDto;
    currentTurn: DiscColor;
    gameStatus: GameStatus;
}