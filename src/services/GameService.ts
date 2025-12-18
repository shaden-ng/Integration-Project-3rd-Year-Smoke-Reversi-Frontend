import axios from "axios";
import type {
    GameState,
    CreateGameResponse,
    MakeMoveRequest,
    DiscColor
} from "../types/game";

axios.defaults.baseURL = "/api";

export async function createGame(): Promise<CreateGameResponse> {
    const { data } = await axios.post<CreateGameResponse>("/games");
    return data;
}

export async function getGame(id: string): Promise<GameState> {
    const { data } = await axios.get<GameState>(`/games/${id}`);
    return data;
}

export async function makeMove(
    gameId: string,
    playerId: string,
    row: number,
    col: number
): Promise<void> {
    const moveRequest: MakeMoveRequest = {
        id: playerId,
        row,
        column: col
    };
    await axios.post(`/games/${gameId}/moves`, moveRequest);
}

export async function getValidMoves(
    gameId: string,
    disc: DiscColor
): Promise<number[][]> {
    const { data } = await axios.get<number[][]>(`/games/${gameId}/${disc}/moves`);
    return data;
}