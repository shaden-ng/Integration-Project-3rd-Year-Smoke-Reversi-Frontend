import axios from "axios"
import type {DiscColor, GameState} from "../models/api/GameState.ts"
import type {CreateGameResponse} from "../models/api/CreateGameResponse.ts"
import type {MakeMoveRequest} from "../models/api/MakeMoveRequest.ts"

axios.defaults.baseURL = "/api"

export async function createGame() {
    const {data} = await axios.post<CreateGameResponse>("/games")
    return data
}

export async function getGame(id: string) {
    const {data} = await axios.get<GameState>(`/games/${id}`)
    return data
}

export async function makeMove(gameId: string, playerId: string, row: number, col: number) {
    const moveRequest: MakeMoveRequest = {
        id: playerId,
        row,
        column: col
    }
    await axios.post(`/games/${gameId}/moves`, moveRequest)
}

export async function getValidMoves(gameId: string, disc: DiscColor) {
    const {data} = await axios.get<number[][]>(`/games/${gameId}/${disc}/moves`)
    return data
}