import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as GameService from "../services/GameService";
import type { GameDto, DiscColor } from "../models/api/GameDto";
import type { CreateGameResponse } from "../models/api/CreateGameResponse";
import type { MakeMoveParams } from "../models/MakeMoveParams";
import type { ValidMovesTuple } from "../models/utils";

// Query hook for game state with auto-polling
export function useGame(gameId: string | null) {
    const { isLoading, isError, error, data: gameDto } = useQuery<GameDto, Error>({
        queryKey: ["reversiGame", gameId],
        queryFn: async () => {
            if (!gameId) throw new Error("No game ID provided");
            return await GameService.getGame(gameId);
        },
        enabled: !!gameId,
        refetchInterval: (query) => {
            const data = query.state.data;
            return data?.gameStatus === 'FINISHED' ? false : 2000;
        },
        refetchOnWindowFocus: false,
    });

    return {
        isLoading,
        isError,
        error,
        gameDto,
        isGameFinished: gameDto?.gameStatus === 'FINISHED',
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

    const { mutate, mutateAsync, isPending, isError, error } = useMutation<CreateGameResponse, Error>({
        mutationFn: () => GameService.createGame(),
        onSuccess: (data) => {
            if (data.gameId) {
                queryClient.invalidateQueries({ queryKey: ["reversiGame", data.gameId] });
            }
        },
    });

    return {
        createGameMutation: mutate,
        createGameAsync: mutateAsync,
        isPending,
        isError,
        error,
    };
}

// Mutation hook for making a move
export function useMakeMove() {
    const queryClient = useQueryClient();

    const { mutate, mutateAsync, isPending, isError, error } = useMutation<void, Error, MakeMoveParams>({
        mutationFn: ({ gameId, playerId, row, col }) =>
            GameService.makeMove(gameId, playerId, row, col),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ["reversiGame", variables.gameId] });
            queryClient.invalidateQueries({ queryKey: ["validMoves", variables.gameId] });
        },
    });

    return {
        makeMoveMutation: mutate,
        makeMoveAsync: mutateAsync,
        isPending,
        isError,
        error,
    };
}