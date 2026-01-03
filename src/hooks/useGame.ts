import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { GameDto, DiscColor } from "../models/api/GameDto";
import type { MakeMoveParams } from "../models/MakeMoveParams";
import type { ValidMovesTuple } from "../models/utils";
import {createGame, getGame, getValidMoves, makeAiMove, makeMove} from "../services/GameService";

// Query hook for game state with auto-polling
export function useGame(gameId: string) {
    const { isLoading, isError, error, data: gameDto } = useQuery<GameDto, Error>({
        queryKey: ["reversiGame", gameId],
        queryFn: async () => {
            if (!gameId) throw new Error("No game ID provided");
            return getGame(gameId);
        },
        enabled: !!gameId,
        refetchInterval: (query) => {
            const data = query.state.data;
            // Stop polling if game is not IN_PROGRESS
            return data?.gameStatus === 'IN_PROGRESS' ? 2000 : false;
        },
        refetchOnWindowFocus: false,
    });

    return {
        isLoading,
        isError,
        error,
        gameDto,
    };
}

// Query hook for valid moves
export function useValidMoves(gameId?: string, currentTurn?: DiscColor, isGameFinished?: boolean) {
    const { isLoading, isError, data: validMoves } = useQuery<ValidMovesTuple[], Error>({
        queryKey: ["validMoves", gameId, currentTurn],
        queryFn: async () => {
            if (!gameId || !currentTurn) return [];
            const moves = await getValidMoves(gameId, currentTurn);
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

    const { mutate, mutateAsync, isPending, isError, error } = useMutation<GameDto, Error>({
        mutationFn: () => createGame(),
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ["reversiGame", data.gameId] });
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
            makeMove(gameId, playerId, row, col),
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

// Mutation hook for making an ai move
export function useMakeAiMove() {
    const queryClient = useQueryClient();

    const { mutate, mutateAsync, isPending, isError, error } = useMutation<void, Error, string>({
        mutationFn: (gameId) => makeAiMove(gameId),
        onSuccess: (_, gameId) => {
            queryClient.invalidateQueries({ queryKey: ["reversiGame", gameId] });
            queryClient.invalidateQueries({ queryKey: ["validMoves", gameId] });
        },
    });

    return {
        makeAiMoveMutation: mutate,
        makeAiMoveAsync: mutateAsync,
        isPending,
        isError,
        error,
    };
}