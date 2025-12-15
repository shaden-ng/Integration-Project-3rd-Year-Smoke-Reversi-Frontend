import axios from "axios";
axios.defaults.baseURL = "/api";

export const GameService = {
    // Create a new standalone game
    createGame: () =>
        axios.post("/games"),

    // Get game by ID
    getGame: (id: string) =>
        axios.get(`/games/${id}`),

    // Make a move in the game
    makeMove: (playerId: string, row: number, col: number) =>
        axios.post(`/games/${playerId}/moves`, {
            id: playerId,
            row,
            column: col
        })
};