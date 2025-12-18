import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BoardContainer } from "../components/board/BoardContainer.tsx";
import { useGame, useValidMoves, useCreateGame, useMakeMove } from "../hooks/useGame.ts";
import '../components/board/Board.scss'
import type { Player, PlayerColor } from "../models/Player.ts";
import type { CellValue, Match } from "../models/Match.ts";

export function GamePage({
                             mode,
                             playerBlack,
                             playerWhite
                         }: {
    mode: 'player' | 'ai';
    playerBlack: Player;
    playerWhite?: Player;
}) {
    useNavigate();
    const secondPlayer: Player = playerWhite ?? { id: crypto.randomUUID(), username: "AI" };

    const [gameId, setGameId] = useState<string | null>(null);
    const [invalidMoveMessage, setInvalidMoveMessage] = useState<string | null>(null);
    const userColor: PlayerColor = 'black';
    const isInitializing = useRef(false);

    // Separate hooks for better organization
    const { isLoading, error, gameState, isGameFinished } = useGame(gameId);
    const { validMoves, isLoading: isLoadingValidMoves } = useValidMoves(
        gameId,
        gameState?.currentTurn,
        isGameFinished
    );
    const { createGameAsync, isPending: isCreating } = useCreateGame();
    const { makeMoveAsync, isPending: isMoving, error: moveError } = useMakeMove();

    const createInitialBoard = (): CellValue[][] => {
        const board = Array(8).fill(null).map(() => Array(8).fill(null));
        board[3][3] = 'white';
        board[3][4] = 'black';
        board[4][3] = 'black';
        board[4][4] = 'white';
        return board;
    };

    // Convert backend board to frontend format
    const convertBoard = (backendCells: (string | null)[][]): CellValue[][] => {
        return backendCells.map((row) =>
            row.map((cell) => {
                if (cell === 'BLACK') return 'black';
                if (cell === 'WHITE') return 'white';
                return null;
            })
        );
    };

    const match: Match = gameState ? {
        id: gameId!,
        playerBlack,
        playerWhite: secondPlayer,
        board: convertBoard(gameState.boardDto.cells),
        status: gameState.gameStatus === 'Finished' ? 'Finished' : 'InProgress',
        currentPlayer: gameState.currentTurn === 'BLACK' ? 'black' : 'white',
        validMoves
    } : {
        id: gameId || crypto.randomUUID(),
        playerBlack,
        playerWhite: secondPlayer,
        board: createInitialBoard(),
        status: 'InProgress',
        currentPlayer: 'black',
        validMoves: []
    };

    // Initialize game
    useEffect(() => {
        if (gameId || isInitializing.current) return;

        isInitializing.current = true;

        const initializeGame = async () => {
            try {
                const response = await createGameAsync();
                const newGameId = response.gameId || response.id;
                if (newGameId) {
                    setGameId(newGameId);
                }
            } catch (err) {
                console.error('Failed to create game:', err);
                isInitializing.current = false;
            }
        };

        initializeGame();
    }, [gameId, createGameAsync]);

    const handleCellClick = async (row: number, col: number) => {
        setInvalidMoveMessage(null);

        if (match.status === 'Finished') {
            setInvalidMoveMessage('Game is finished!');
            setTimeout(() => setInvalidMoveMessage(null), 2000);
            return;
        }

        if (match.currentPlayer !== userColor) {
            setInvalidMoveMessage(`It's ${match.currentPlayer === 'black' ? playerBlack.username : secondPlayer.username}'s turn!`);
            setTimeout(() => setInvalidMoveMessage(null), 2000);
            return;
        }

        if (match.board[row][col] !== null) {
            setInvalidMoveMessage('This cell is already occupied!');
            setTimeout(() => setInvalidMoveMessage(null), 2000);
            return;
        }

        const isValid = validMoves.some(([r, c]) => r === row && c === col);

        if (!isValid) {
            setInvalidMoveMessage('Invalid move! You must flip at least one opponent disc.');
            setTimeout(() => setInvalidMoveMessage(null), 2000);
            return;
        }

        try {
            if (!gameId) return;

            await makeMoveAsync({
                gameId,
                playerId: playerBlack.id.toString(),
                row,
                col
            });
        } catch (err: unknown) {
            console.error('Failed to make move:', err);
            const errorMsg = err && typeof err === 'object' && 'response' in err
                ? (err.response as { data?: { message?: string } }).data?.message || 'Failed to make move'
                : 'Failed to make move';
            setInvalidMoveMessage(errorMsg);
            setTimeout(() => setInvalidMoveMessage(null), 3000);
        }
    };

    const blackCount = match.board.flat().filter(c => c === 'black').length;
    const whiteCount = match.board.flat().filter(c => c === 'white').length;

    const displayError = error || (moveError ? 'Failed to make move' : null);

    return (
        <div className="reversi-game-page-wrapper">
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="reversi-game-content"
            >
                {(isLoading || isCreating || isMoving) && (
                    <div className="loading-overlay">
                        <p>Loading...</p>
                    </div>
                )}

                {displayError && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="error-message"
                        style={{
                            position: 'fixed',
                            top: '20px',
                            left: '50%',
                            transform: 'translateX(-50%)',
                            background: '#ff4444',
                            color: 'white',
                            padding: '12px 24px',
                            borderRadius: '8px',
                            zIndex: 1000
                        }}
                    >
                        {displayError.toString()}
                    </motion.div>
                )}

                <BoardContainer
                    mode={mode}
                    match={match}
                    playerBlack={playerBlack}
                    playerWhite={secondPlayer}
                    blackCount={blackCount}
                    whiteCount={whiteCount}
                    userColor={userColor}
                    currentValidMoves={validMoves}
                    onCellClick={handleCellClick}
                />

                {invalidMoveMessage && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="invalid-move-message"
                    >
                        {invalidMoveMessage}
                    </motion.div>
                )}

                {isGameFinished && (
                    <div className="winner-popup">
                        <p className="winner-text">
                            {blackCount > whiteCount
                                ? `${playerBlack.username} wins!`
                                : whiteCount > blackCount
                                    ? `${secondPlayer.username} wins!`
                                    : "It's a draw!"}
                        </p>
                        <p className="final-score">
                            Final Score: {blackCount} - {whiteCount}
                        </p>
                    </div>
                )}
            </motion.div>
        </div>
    );
}