import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as GameService from "../services/GameService";
import type {DiscColor, GameState} from "../models/api/GameState.ts";
import type { CreateGameResponse } from "../models/api/CreateGameResponse.ts";
import type { MakeMoveParams } from "../models/MakeMoveParams.ts";
import type { ValidMovesTuple } from "../models/utils.ts";

// Query hook for game state with auto-polling
export function useGame(gameId: string | null) {
    const { isLoading, isError, error, data: gameState } = useQuery<GameState, Error>({
        queryKey: ["reversiGame", gameId],
        queryFn: async () => {
            if (!gameId) throw new Error("No game ID provided");
            return await GameService.getGame(gameId);
        },
        enabled: !!gameId,
        refetchInterval: (query) => {
            const data = query.state.data;
            return data?.gameStatus === 'Finished' ? false : 2000;
        },
        refetchOnWindowFocus: false,
    });

    return {
        isLoading,
        isError,
        error,
        gameState,
        isGameFinished: gameState?.gameStatus === 'Finished',
    };
}

// Query hook for valid moves
export function useValidMoves(gameId: string | null, currentTurn: DiscColor | undefined, isGameFinished?: boolean) {
    const { isLoading, isError, data: validMoves } = useQuery<ValidMovesTuple[], Error>({
        queryKey: ["validMoves", gameId, currentTurn],
        queryFn: async () => {
            if (!gameId || !currentTurn) return [];
            const moves = await GameService.getValidMoves(gameId, currentTurn);
            return moves.map((move) => [move[0], move[1]] as ValidMovesTuple);
        },
        enabled: !!gameId && !isGameFinished && !!currentTurn,
        refetchOnWindowFocus: false,
    });

    return {
        isLoading,
        isError,
        validMoves: validMoves || [],
    };
}

// Mutation hook for creating a game
export function useCreateGame() {
    const queryClient = useQueryClient();

    const { mutate: createGameMutation, mutateAsync: createGameAsync, isPending, isError, error } = useMutation<CreateGameResponse, Error>({
        mutationFn: () => GameService.createGame(),
        onSuccess: (data) => {
            const newGameId = data.gameId || data.id;
            if (newGameId) {
                queryClient.invalidateQueries({ queryKey: ["reversiGame", newGameId] });
            }
        },
    });

    return {
        createGameMutation,
        createGameAsync,
        isPending,
        isError,
        error,
    };
}

// Mutation hook for making a move
export function useMakeMove() {
    const queryClient = useQueryClient();

    const { mutate: makeMoveMutation, mutateAsync: makeMoveAsync, isPending, isError, error } = useMutation<void, Error, MakeMoveParams>({
        mutationFn: ({ gameId, playerId, row, col }) =>
            GameService.makeMove(gameId, playerId, row, col),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ["reversiGame", variables.gameId] });
            queryClient.invalidateQueries({ queryKey: ["validMoves", variables.gameId] });
        },
    });

    return {
        makeMoveMutation,
        makeMoveAsync,
        isPending,
        isError,
        error,
    };
}