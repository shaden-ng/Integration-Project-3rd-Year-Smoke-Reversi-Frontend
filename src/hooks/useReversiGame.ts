import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as GameService from "../services/GameService";
import type {
    DiscColor
} from "../types/Game.ts";
import type {GameState} from "../types/api/GameState.ts";
import type {CreateGameResponse} from "../types/api/CreateGameResponse.ts";
import type {MakeMoveParams} from "../types/MakeMoveParams.ts";
import type {ValidMovesTuple} from "../types/utils.ts";

export function useReversiGame(gameId: string | null, enabled: boolean = true) {
    const queryClient = useQueryClient();

    // game state with automatic polling
    const gameQuery = useQuery<GameState, Error>({
        queryKey: ["reversiGame", gameId],
        queryFn: async () => {
            if (!gameId) throw new Error("No game ID provided");
            return await GameService.getGame(gameId);
        },
        enabled: enabled && !!gameId,
        refetchInterval: (query) => {
            // Stop polling if game is finished
            const data = query.state.data;
            return data?.gameStatus === 'FINISHED' ? false : 2000;
        },
        refetchOnWindowFocus: false,
    });

    // Query for valid moves
    const validMovesQuery = useQuery<ValidMovesTuple[], Error>({
        queryKey: ["validMoves", gameId, gameQuery.data?.currentTurn],
        queryFn: async () => {
            if (!gameId || !gameQuery.data?.currentTurn) return [];
            const disc: DiscColor = gameQuery.data.currentTurn;
            const moves = await GameService.getValidMoves(gameId, disc);
            return moves.map((move) => [move[0], move[1]] as ValidMovesTuple);
        },
        enabled: enabled && !!gameId && gameQuery.data?.gameStatus !== 'FINISHED',
        refetchOnWindowFocus: false,
    });

    const createGame = useMutation<CreateGameResponse, Error>({
        mutationFn: () => GameService.createGame(),
        onSuccess: (data) => {
            const newGameId = data.gameId || data.id;
            if (newGameId) {
                queryClient.invalidateQueries({ queryKey: ["reversiGame", newGameId] });
            }
        },
    });

    const makeMove = useMutation<void, Error, MakeMoveParams>({
        mutationFn: ({ gameId, playerId, row, col }) =>
            GameService.makeMove(gameId, playerId, row, col),
        onSuccess: (_, variables) => {
            // Invalidate game state to trigger refetch
            queryClient.invalidateQueries({ queryKey: ["reversiGame", variables.gameId] });
            queryClient.invalidateQueries({ queryKey: ["validMoves", variables.gameId] });
        },
    });

    return {
        isLoading: gameQuery.isLoading,
        isError: gameQuery.isError,
        error: gameQuery.error,
        gameState: gameQuery.data,

        validMoves: validMovesQuery.data || [],
        isLoadingValidMoves: validMovesQuery.isLoading,

        createGame,
        makeMove,

        isGameFinished: gameQuery.data?.gameStatus === 'FINISHED',
    };
}