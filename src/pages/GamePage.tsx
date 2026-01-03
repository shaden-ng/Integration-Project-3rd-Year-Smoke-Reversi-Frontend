import {useState, useEffect, useContext, useMemo} from 'react';
import { motion } from 'framer-motion';
import BoardContainer from "../components/board/BoardContainer.tsx";
import {useGame, useValidMoves, useMakeMove, useMakeAiMove} from "../hooks/useGame.ts";
import { extractErrorMessage } from "../utils/errorHandler.ts";
import '../components/board/Board.scss'
import type { Player } from "../models/Player.ts";
import type { CellValue, Match } from "../models/Match.ts";
import { EndGame } from "../components/EndGame.tsx";
import {useParams} from "react-router";
import {UserContext} from "../context/UserContext.ts";

export function GamePage({
                             mode,
                             playerBlack: propPlayerBlack,
                             playerWhite: propPlayerWhite
                         }: {
    mode: 'player' | 'ai';
    playerBlack?: Player;
    playerWhite?: Player;
}) {
    const { user } = useContext(UserContext);
    const { gameInstanceId } = useParams<{ gameInstanceId: string }>();
    const { gameDto } = useGame(gameInstanceId!);


    const [invalidMoveMessage, setInvalidMoveMessage] = useState<string | null>(null);
    const [invalidMove, setInvalidMove] = useState<{row: number, col: number} | null>(null);
    const [showEndModal, setShowEndModal] = useState(false);
    const [isPassingMove, setIsPassingMove] = useState(false);
    const { makeMoveAsync } = useMakeMove();
    const { makeAiMoveAsync } = useMakeAiMove();
    const isGameFinished = gameDto?.gameStatus !== 'IN_PROGRESS';
    const { validMoves } = useValidMoves(gameDto?.gameId, gameDto?.currentTurn, isGameFinished);

    // Memoize gameDto properties to prevent unnecessary effect triggers
    const gameDtoState = useMemo(() => ({
        gameId: gameDto?.gameId,
        currentTurn: gameDto?.currentTurn,
        winner: gameDto?.winner,
        blackPlayerIsAi: gameDto?.blackPlayer.isAi,
        whitePlayerIsAi: gameDto?.whitePlayer.isAi,
    }), [gameDto?.gameId, gameDto?.currentTurn, gameDto?.winner, gameDto?.blackPlayer.isAi, gameDto?.whitePlayer.isAi]);

    useEffect(() => {
        if (isGameFinished && gameDto?.winner) {
            // Small delay for better user exp
            const timer = setTimeout(() => {
                setShowEndModal(true);
            }, 1000);
            return () => clearTimeout(timer);
        }
    }, [isGameFinished, gameDto?.winner]);

    useEffect(() => {
        if (!gameDto || isGameFinished || mode !== 'ai') return;

        const isCurrentPlayerAi =
            (gameDto.currentTurn === 'BLACK' && gameDto.blackPlayer.isAi) ||
            (gameDto.currentTurn === 'WHITE' && gameDto.whitePlayer.isAi);

        if (isCurrentPlayerAi) {
            // Small delay for better UX
            const timer = setTimeout(() => {
                makeAiMoveAsync(gameDto.gameId).catch((err) => {
                    console.error('AI move failed:', err);
                    const message = extractErrorMessage(err, 'AI move failed');
                    setInvalidMoveMessage(message);
                    setTimeout(() => setInvalidMoveMessage(null), 3000);
                });
            }, 1000);

            return () => clearTimeout(timer);
        }
    }, [gameDto, gameDtoState, isGameFinished, mode, makeAiMoveAsync]);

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

    console.log(mode);

    // Use props if provided, otherwise get from gameDto
    const playerBlack: Player = propPlayerBlack || {
        id: gameDto.blackPlayer.playerId,
        username: gameDto.blackPlayer.userName
    };

    const playerWhite: Player = propPlayerWhite || {
        id: gameDto.whitePlayer.playerId,
        username: gameDto.whitePlayer.userName
    };

    const isCurrentUsersTurn =
        user &&
        ((gameDto.currentTurn === 'BLACK' && playerBlack.id === user.id) ||
            (gameDto.currentTurn === 'WHITE' && playerWhite.id === user.id));

    const handleCellClick = async (row: number, col: number) => {
        if (!gameDto || isGameFinished) return;

        if (!isCurrentUsersTurn) {
            setInvalidMoveMessage("It's not your turn");
            setInvalidMove({ row, col });

            setTimeout(() => {
                setInvalidMoveMessage(null);
                setInvalidMove(null);
            }, 3000);

            return;
        }

        const currentPlayerId = gameDto.currentTurn === 'BLACK' ? playerBlack.id : playerWhite.id;
        try {
            if (!gameDto.gameId) return;

            await makeMoveAsync({
                gameId: gameDto.gameId,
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

        if (!isCurrentUsersTurn) {
            setInvalidMoveMessage("It's not your turn");
            setTimeout(() => {
                setInvalidMoveMessage(null);
                setInvalidMove(null);
            }, 3000);
            return;
        }

        setIsPassingMove(true);
        const currentPlayerId = gameDto.currentTurn === 'BLACK' ? playerBlack.id : playerWhite.id;

        try {
            if (!gameDto.gameId) return;

            // Make a move to any valid cell (backend will detect no moves and pass)
            // Since there are no valid moves, we place at 0,0
            await makeMoveAsync({
                gameId: gameDto.gameId,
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

    const match: Match = {
        id: gameDto.gameId,
        playerBlack,
        playerWhite,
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
                    playerWhite={playerWhite}
                    blackCount={gameDto.scores.BLACK}
                    whiteCount={gameDto.scores.WHITE}
                    currentValidMoves={isCurrentUsersTurn ? validMoves : []}
                    invalidMove={invalidMove}
                    onCellClick={handleCellClick}
                    onPass={handlePass}
                    isPassingMove={isPassingMove}
                    isCurrentUsersTurn={isCurrentUsersTurn}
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

            <EndGame
                isOpen={showEndModal}
                winner={gameDto.winner}
                blackPlayer={playerBlack}
                whitePlayer={playerWhite}
                blackScore={gameDto.scores.BLACK}
                whiteScore={gameDto.scores.WHITE}
            />
        </div>
    );
}