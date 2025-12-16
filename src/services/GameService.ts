import axios from "axios";
axios.defaults.baseURL = "/api";

export const GameService = {
    // Create a new standalone game (not from game platform)
    createGame: () =>
        axios.post("/games"),

    // Get game by ID
    getGame: (id: string) =>
        axios.get(`/games/${id}`),

    // Make a move
    makeMove: (gameId: string, playerId: string, row: number, col: number) =>
        axios.post(`/games/${gameId}/moves`, {
            id: playerId,
            row,
            column: col
        }),

    // Get valid moves for a disc color
    getValidMoves: (gameId: string, disc: 'BLACK' | 'WHITE') =>
        axios.get(`/games/${gameId}/${disc}/moves`)
};