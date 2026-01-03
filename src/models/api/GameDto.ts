export interface GameDto {
    gameId: string;
    lobbyId: string;
    boardDto: ReversiBoardDto;
    blackPlayer: PlayerDto;
    whitePlayer: PlayerDto;
    currentTurn: DiscColor;
    gameStatus: GameStatus;
    consecutivePasses: number;
    scores: ScoresDto;
    winner: Winner;
    startTime: string;
    endTime: string | null;
}

export interface ScoresDto {
    BLACK: number;
    WHITE: number;
}

export interface ReversiBoardDto {
    cells: string[][];
    directions: number[][];
}

export interface PlayerDto {
    playerId: string;
    userName: string;
    disc: DiscColor;
    isAi: boolean;
}

export type DiscColor = 'BLACK' | 'WHITE';
export type GameStatus = 'IN_PROGRESS' | 'FIRST_PLAYER_WIN' | 'SECOND_PLAYER_WIN' | 'DRAW' | 'CANCELLED';

export type Winner = 'BLACK' | 'WHITE' | 'DRAW' | null;