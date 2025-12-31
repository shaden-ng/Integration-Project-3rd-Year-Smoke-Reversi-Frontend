import axios from "axios";
import type { GameDto, DiscColor } from "../models/api/GameDto";
import type { CreateGameResponse } from "../models/api/CreateGameResponse";
import type { MakeMoveRequest } from "../models/api/MakeMoveRequest";

axios.defaults.baseURL = '/api';

export async function createGame() {
    const { data: newGame } = await axios.post<GameDto>('/games');
    return newGame;
}

export async function createGameAgainstAI(): Promise<CreateGameResponse> {
    const { data } = await axios.post<CreateGameResponse>('/games');
    return data;
}

export async function getGame(gameId: string): Promise<GameDto> {
    const { data } = await axios.get<GameDto>(`/games/${gameId}`);
    return data;
}

export async function makeMove(gameId: string, playerId: string, row: number, col: number): Promise<void> {
    const moveRequest: MakeMoveRequest = {
        id: playerId,
        row,
        column: col
    };
    await axios.post(`/games/${gameId}/moves`, moveRequest);
}

export async function getValidMoves(gameId: string, disc: DiscColor): Promise<number[][]> {
    const { data } = await axios.get<number[][]>(`/games/${gameId}/${disc}/moves`);
    return data;
}