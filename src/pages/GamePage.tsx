import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BoardContainer } from "../components/board/BoardContainer.tsx";
import { useGame, useValidMoves, useCreateGame, useMakeMove } from "../hooks/useGame.ts";
import { extractErrorMessage } from "../utils/errorHandler.ts";
import '../components/board/Board.scss'
import type { Player } from "../models/Player.ts";
import type { CellValue, Match } from "../models/Match.ts";

export function GamePage({
                             mode,
                             playerBlack,
                             playerWhite
                         }: {
    mode: 'player' | 'ai';
    playerBlack: Player;
    playerWhite: Player;
}) {
    useNavigate();
    const secondPlayer: Player = playerWhite ?? { id: crypto.randomUUID(), username: "AI" };

    const [gameId, setGameId] = useState<string | null>(null);
    const [invalidMoveMessage, setInvalidMoveMessage] = useState<string | null>(null);
    const isInitializing = useRef(false);

    const { gameDto, isGameFinished } = useGame(gameId);
    const { validMoves } = useValidMoves(gameId, gameDto?.currentTurn, isGameFinished);
    const { createGameAsync } = useCreateGame();
    const { makeMoveAsync } = useMakeMove();
    const [invalidMove, setInvalidMove] = useState<{row: number, col: number} | null>(null);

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
        if (!gameDto) return;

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
        return null;
    }

    const match: Match = {
        id: gameId!,
        playerBlack,
        playerWhite: secondPlayer,
        boardDto: convertBoard(gameDto.boardDto.cells),
        status: gameDto.gameStatus === 'FINISHED' ? 'Finished' : 'InProgress',
        currentPlayer: gameDto.currentTurn === 'BLACK' ? 'black' : 'white',
        validMoves
    };

    //const displayError = error || (moveError ? 'Failed to make move' : null);

    return (
        <div className="reversi-game-page-wrapper">
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="reversi-game-content"
            >
                {/*TODO overbodig ni?*/}
                {/*{displayError && (*/}
                {/*    <motion.div*/}
                {/*        initial={{ opacity: 0, y: -10 }}*/}
                {/*        animate={{ opacity: 1, y: 0 }}*/}
                {/*        exit={{ opacity: 0 }}*/}
                {/*        className="error-message"*/}
                {/*        style={{*/}
                {/*            position: 'fixed',*/}
                {/*            top: '20px',*/}
                {/*            left: '50%',*/}
                {/*            transform: 'translateX(-50%)',*/}
                {/*            background: '#ff4444',*/}
                {/*            color: 'white',*/}
                {/*            padding: '12px 24px',*/}
                {/*            borderRadius: '8px',*/}
                {/*            zIndex: 1000*/}
                {/*        }}*/}
                {/*    >*/}
                {/*        {displayError.toString()}*/}
                {/*    </motion.div>*/}
                {/*)}*/}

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

                {isGameFinished && gameDto.winner && (
                    <div className="winner-popup">
                        <p className="winner-text">
                            {gameDto.winner === 'BLACK'
                                ? `${playerBlack.username} wins!`
                                : gameDto.winner === 'WHITE'
                                    ? `${secondPlayer.username} wins!`
                                    : "It's a draw!"}
                        </p>
                        <p className="final-score">
                            Final Score: {gameDto.scores.BLACK} - {gameDto.scores.WHITE}
                        </p>
                    </div>
                )}
            </motion.div>
        </div>
    );
}