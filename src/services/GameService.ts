import axios from "axios";
import type { GameDto, DiscColor } from "../models/api/GameDto";
import type { MakeMoveRequest } from "../models/api/MakeMoveRequest";

export async function createGame() {
    const { data: newGame } = await axios.post<GameDto>('/api/games');
    return newGame;
}

export async function createGameAgainstAI(): Promise<GameDto> {
    const { data } = await axios.post<GameDto>('/api/games');
    return data;
}

export async function getGame(gameId: string): Promise<GameDto> {
    const { data } = await axios.get<GameDto>(`/api/games/${gameId}`);
    return data;
}

export async function makeMove(gameId: string, playerId: string, row: number, col: number): Promise<void> {
    const moveRequest: MakeMoveRequest = {
        id: playerId,
        row,
        column: col
    };
    await axios.post(`/api/games/${gameId}/moves`, moveRequest);
}

export async function makeAiMove(gameId: string): Promise<void> {
    await axios.post(`/api/games/${gameId}/ai-moves`);
}


export async function getValidMoves(gameId: string, disc: DiscColor): Promise<number[][]> {
    const { data } = await axios.get<number[][]>(`/api/games/${gameId}/${disc}/moves`);
    return data;
}