// DOMAIN TYPES

export type DiscColor = 'BLACK' | 'WHITE';
export type GameStatus = 'IN_PROGRESS' | 'FINISHED';
export type CellValue = 'black' | 'white' | null;
export type PlayerColor = 'black' | 'white';

export interface Player {
    id: string | number;
    username: string;
}

export interface BoardDto {
    cells: (string | null)[][];
}

export interface ReversiMatch {
    id: string;
    playerBlack: Player;
    playerWhite: Player;
    board: CellValue[][];
    status: 'InProgress' | 'Finished';
    currentPlayer: PlayerColor;
    validMoves: [number, number][];
}

// API TYPES

export interface GameState {
    gameId?: string;
    id?: string;
    boardDto: BoardDto;
    currentTurn: DiscColor;
    gameStatus: GameStatus;
}

export interface CreateGameResponse {
    gameId?: string;
    id?: string;
}

export interface MakeMoveRequest {
    id: string;
    row: number;
    column: number;
}

export interface MakeMoveParams {
    gameId: string;
    playerId: string;
    row: number;
    col: number;
}

// util

export type ValidMovesTuple = [number, number];