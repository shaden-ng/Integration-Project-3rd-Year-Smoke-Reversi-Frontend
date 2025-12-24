import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { BoardContainer } from "../components/board/BoardContainer.tsx";
import { useGame, useValidMoves, useCreateGame, useMakeMove } from "../hooks/useGame.ts";
import { extractErrorMessage } from "../utils/errorHandler.ts";
import '../components/board/Board.scss'
import type { Player } from "../models/Player.ts";
import type { CellValue, Match } from "../models/Match.ts";
import { EndGame } from "../components/EndGame.tsx";

export function GamePage({
                             mode,
                             playerBlack,
                             playerWhite
                         }: {
    mode: 'player' | 'ai';
    playerBlack: Player;
    playerWhite: Player;
}) {
    const secondPlayer: Player = playerWhite ?? { id: crypto.randomUUID(), username: "AI" };

    const [gameId, setGameId] = useState<string | null>(null);
    const [invalidMoveMessage, setInvalidMoveMessage] = useState<string | null>(null);
    const [invalidMove, setInvalidMove] = useState<{row: number, col: number} | null>(null);
    const [showEndModal, setShowEndModal] = useState(false);
    const [isPassingMove, setIsPassingMove] = useState(false);
    const [showGiveUpConfirm, setShowGiveUpConfirm] = useState(false);
    const isInitializing = useRef(false);
    const [forcedWinner, setForcedWinner] = useState<"BLACK" | "WHITE" | "DRAW" | null>(null);


    const { gameDto } = useGame(gameId);

    // Check if game is finished backend status
    const isGameFinished = gameDto?.gameStatus !== 'IN_PROGRESS';

    const { validMoves } = useValidMoves(gameId, gameDto?.currentTurn, isGameFinished);
    const { createGameAsync } = useCreateGame();
    const { makeMoveAsync } = useMakeMove();

    useEffect(() => {
        if (isGameFinished && gameDto?.winner) {
            // Small delay for better user exp
            const timer = setTimeout(() => {
                setShowEndModal(true);
            }, 1000);
            return () => clearTimeout(timer);
        }
    }, [isGameFinished, gameDto?.winner]);

    // Initialize game
    useEffect(() => {
        if (gameId || isInitializing.current) return;

        isInitializing.current = true;

        const initializeGame = async () => {
            try {
                const response = await createGameAsync();
                if (response.gameId) {
                    setGameId(response.gameId);
                }
            } catch (err) {
                console.error('Failed to create game:', err);
                isInitializing.current = false;
            }
        };

        initializeGame();
    }, [gameId, createGameAsync]);

    const handleCellClick = async (row: number, col: number) => {
        if (!gameDto || isGameFinished) return;

        const currentPlayerId = gameDto.currentTurn === 'BLACK' ? playerBlack.id : playerWhite.id;

        try {
            if (!gameId) return;

            await makeMoveAsync({
                gameId,
                playerId: currentPlayerId.toString(),
                row,
                col
            });
        } catch (err: unknown) {
            console.error('Failed to make move:', err);
            const message = extractErrorMessage(err, 'Failed to make move');
            setInvalidMoveMessage(message);
            setInvalidMove({ row, col });

            setTimeout(() => {
                setInvalidMoveMessage(null);
                setInvalidMove(null);
            }, 3000);
        }
    };

    const handlePass = async () => {
        if (!gameDto || isGameFinished || validMoves.length > 0) return;

        setIsPassingMove(true);
        const currentPlayerId = gameDto.currentTurn === 'BLACK' ? playerBlack.id : playerWhite.id;

        try {
            if (!gameId) return;

            // Make a move to any valid cell (backend will detect no moves and pass)
            // Since there are no valid moves, we place at 0,0
            await makeMoveAsync({
                gameId,
                playerId: currentPlayerId.toString(),
                row: 0,
                col: 0
            });
        } catch (err: unknown) {
            console.error('Failed to pass:', err);
            const message = extractErrorMessage(err, 'Failed to pass turn');
            setInvalidMoveMessage(message);

            setTimeout(() => {
                setInvalidMoveMessage(null);
            }, 3000);
        } finally {
            setIsPassingMove(false);
        }
    };

    const handleGiveUp = () => {
        setShowGiveUpConfirm(true);
    };

    const confirmGiveUp = () => {
        const winnerAfterGiveUp = gameDto?.currentTurn === 'BLACK' ? 'WHITE' : 'BLACK';

        setForcedWinner(winnerAfterGiveUp);
        setShowGiveUpConfirm(false);
        setShowEndModal(true);
    };

    const cancelGiveUp = () => {
        setShowGiveUpConfirm(false);
    };



    // Convert backend board to frontend format
    const convertBoard = (backendCells: string[][]): CellValue[][] => {
        return backendCells.map((row) =>
            row.map((cell) => {
                if (cell === 'BLACK') return 'black';
                if (cell === 'WHITE') return 'white';
                return null;
            })
        );
    };

    if (!gameDto) {
        return (
            <div className="reversi-game-page-wrapper">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="reversi-game-content"
                >
                    <p style={{ textAlign: 'center', color: '#6b7280' }}>Loading game...</p>
                </motion.div>
            </div>
        );
    }

    const match: Match = {
        id: gameId!,
        playerBlack,
        playerWhite: secondPlayer,
        boardDto: convertBoard(gameDto.boardDto.cells),
        status: isGameFinished ? 'Finished' : 'InProgress',
        currentPlayer: gameDto.currentTurn === 'BLACK' ? 'black' : 'white',
        validMoves
    };

    return (
        <div className="reversi-game-page-wrapper">
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="reversi-game-content"
            >
                <BoardContainer
                    mode={mode}
                    match={match}
                    playerBlack={playerBlack}
                    playerWhite={secondPlayer}
                    blackCount={gameDto.scores.BLACK}
                    whiteCount={gameDto.scores.WHITE}
                    currentValidMoves={validMoves}
                    invalidMove={invalidMove}
                    onCellClick={handleCellClick}
                    onPass={handlePass}
                    onGiveUp={handleGiveUp}
                    isPassingMove={isPassingMove}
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
            </motion.div>

            {/* Give up*/}
            {showGiveUpConfirm && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="game-end-overlay"
                    onClick={cancelGiveUp}
                >
                    <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="game-end-modal"
                        onClick={(e) => e.stopPropagation()}
                        style={{ maxWidth: '400px' }}
                    >
                        <h2 style={{ marginBottom: '1rem', fontSize: '1.5rem', color: '#1f2937' }}>
                            Give Up?
                        </h2>
                        <p style={{ marginBottom: '1.5rem', color: '#6b7280' }}>
                            Are you sure you want to give up? This will end the game.
                        </p>
                        <div className="action-buttons">
                            <button
                                onClick={cancelGiveUp}
                                className="action-button secondary"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmGiveUp}
                                className="action-button primary"
                                style={{ background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)' }}
                            >
                                Give Up
                            </button>
                        </div>
                    </motion.div>
                </motion.div>
            )}

            <EndGame
                isOpen={showEndModal}
                winner={forcedWinner || gameDto.winner}
                blackPlayer={playerBlack}
                whitePlayer={secondPlayer}
                blackScore={gameDto.scores.BLACK}
                whiteScore={gameDto.scores.WHITE}
            />
        </div>
    );
}