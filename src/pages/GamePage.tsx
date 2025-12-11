import { useState } from 'react';
import {useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Gamepad2, ArrowLeft } from 'lucide-react';
import type {Player} from "../models/Player.ts";
import type {CellValue, ReversiMatch} from "../models/ReversiMatch.ts";
import { ReversiBoardContainer } from "../components/board/ReversiBoardContainer.tsx";
import '../components/board/ReversiBoard.scss'

// Add this CSS to your ReversiBoard.scss file:
/*
.invalid-move-message {
  margin-bottom: 1.5rem;
  padding: 1rem;
  background-color: #fee;
  border: 2px solid #ef4444;
  border-radius: 0.75rem;
  text-align: center;
  font-weight: 600;
  color: #991b1b;
}
*/

export function GamePage({
                             mode,
                             playerBlack,
                             playerWhite
                         }: {
    mode: 'player' | 'ai';
    playerBlack: Player;
    playerWhite?: Player;
}) {
    const navigate = useNavigate();
    const secondPlayer: Player = playerWhite ?? { id: -1, username: "AI" };

    const createInitialBoard = (): CellValue[][] => {
        const board = Array(8).fill(null).map(() => Array(8).fill(null));
        board[3][3] = 'white';
        board[3][4] = 'black';
        board[4][3] = 'black';
        board[4][4] = 'white';
        return board;
    };

    const [match, setMatch] = useState<ReversiMatch>({
        id: crypto.randomUUID(),
        playerBlack,
        playerWhite: secondPlayer,
        board: createInitialBoard(),
        status: 'InProgress',
        currentPlayer: 'black',
        validMoves: []
    });

    const [showWinner, setShowWinner] = useState(false);
    const [invalidMoveMessage, setInvalidMoveMessage] = useState<string | null>(null);
    const userColor = 'black'; // Demo: user always plays black

    const getValidMoves = (board: CellValue[][], player: 'black' | 'white'): [number, number][] => {
        const validMoves: [number, number][] = [];
        const directions = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];

        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                if (board[row][col] !== null) continue;

                for (const [dx, dy] of directions) {
                    let r = row + dx;
                    let c = col + dy;
                    let hasOpponent = false;

                    while (r >= 0 && r < 8 && c >= 0 && c < 8) {
                        if (board[r][c] === null) break;
                        if (board[r][c] === player) {
                            if (hasOpponent) {
                                validMoves.push([row, col]);
                            }
                            break;
                        }
                        hasOpponent = true;
                        r += dx;
                        c += dy;
                    }
                }
            }
        }

        return [...new Set(validMoves.map(m => m.join(','))).values()].map(m => m.split(',').map(Number) as [number, number]);
    };

    const flipDiscs = (board: CellValue[][], row: number, col: number, player: 'black' | 'white'): CellValue[][] => {
        const newBoard = board.map(r => [...r]);
        const opponent = player === 'black' ? 'white' : 'black';
        const directions = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];

        newBoard[row][col] = player;

        for (const [dx, dy] of directions) {
            const toFlip: [number, number][] = [];
            let r = row + dx;
            let c = col + dy;

            while (r >= 0 && r < 8 && c >= 0 && c < 8 && newBoard[r][c] === opponent) {
                toFlip.push([r, c]);
                r += dx;
                c += dy;
            }

            if (r >= 0 && r < 8 && c >= 0 && c < 8 && newBoard[r][c] === player && toFlip.length > 0) {
                toFlip.forEach(([fr, fc]) => {
                    newBoard[fr][fc] = player;
                });
            }
        }

        return newBoard;
    };

    const handleCellClick = (row: number, col: number) => {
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

        const validMoves = getValidMoves(match.board, match.currentPlayer);
        const isValid = validMoves.some(([r, c]) => r === row && c === col);

        if (!isValid) {
            setInvalidMoveMessage('Invalid move! You must flip at least one opponent disc.');
            setTimeout(() => setInvalidMoveMessage(null), 2000);
            return;
        }

        const newBoard = flipDiscs(match.board, row, col, match.currentPlayer);
        const nextPlayer = match.currentPlayer === 'black' ? 'white' : 'black';
        const nextValidMoves = getValidMoves(newBoard, nextPlayer);

        const blackCount = newBoard.flat().filter(c => c === 'black').length;
        const whiteCount = newBoard.flat().filter(c => c === 'white').length;
        const hasNextPlayerMoves = nextValidMoves.length > 0;
        const hasCurrentPlayerMoves = getValidMoves(newBoard, match.currentPlayer).length > 0;

        let newStatus: ReversiMatch['status'] = 'InProgress';
        let newCurrentPlayer: 'black' | 'white' = nextPlayer;
        let finalWinnerPopup = false;

        if (blackCount + whiteCount === 64 || (!hasNextPlayerMoves && !hasCurrentPlayerMoves)) {
            newStatus = 'Finished';
            finalWinnerPopup = true;
        } else if (!hasNextPlayerMoves && hasCurrentPlayerMoves) {
            newCurrentPlayer = match.currentPlayer;
        }

        setMatch({
            ...match,
            board: newBoard,
            status: newStatus,
            currentPlayer: newCurrentPlayer,
            validMoves: newStatus === 'Finished' ? [] : getValidMoves(newBoard, newCurrentPlayer)
        });

        setShowWinner(finalWinnerPopup);
    };

    const blackCount = match.board.flat().filter(c => c === 'black').length;
    const whiteCount = match.board.flat().filter(c => c === 'white').length;
    const currentValidMoves = getValidMoves(match.board, match.currentPlayer);

    return (
        <div className="reversi-game-page-wrapper">
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="reversi-game-content"
            >
                <ReversiBoardContainer
                    mode={mode}
                    match={match}
                    playerBlack={playerBlack}
                    playerWhite={secondPlayer}
                    blackCount={blackCount}
                    whiteCount={whiteCount}
                    userColor={userColor}
                    currentValidMoves={currentValidMoves}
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

                {showWinner && (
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

                <div className="game-controls">
                    <button
                        onClick={() => {
                            setMatch({
                                id: crypto.randomUUID(),
                                playerBlack,
                                playerWhite: secondPlayer,
                                board: createInitialBoard(),
                                status: 'InProgress',
                                currentPlayer: 'black',
                                validMoves: []
                            });
                            setShowWinner(false);
                            setInvalidMoveMessage(null);
                        }}
                        className="new-game-button"
                    >
                        <Gamepad2 size={20} />
                        New Game
                    </button>
                    <button
                        onClick={() => navigate('/game-mode')}
                        className="back-button"
                    >
                        <ArrowLeft size={20} />
                        Back to Mode Selection
                    </button>
                </div>
            </motion.div>
        </div>
    );
}