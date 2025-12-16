import {useState, useEffect, useRef} from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Gamepad2, ArrowLeft } from 'lucide-react';
import type { Player } from "../models/Player.ts";
import type { CellValue, ReversiMatch } from "../models/ReversiMatch.ts";
import { ReversiBoardContainer } from "../components/board/ReversiBoardContainer.tsx";
import { GameService } from "../services/GameService.ts";
import '../components/board/ReversiBoard.scss'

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
    const secondPlayer: Player = playerWhite ?? { id: crypto.randomUUID(), username: "AI" };
    const initializedRef = useRef(false);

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
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const userColor = 'black'; // Demo: user always plays black
    const [currentValidMoves, setCurrentValidMoves] = useState<[number, number][]>([]);

    // Fetch valid moves from backend
    const fetchValidMoves = async (gameId: string, disc: 'black' | 'white'): Promise<[number, number][]> => {
        try {
            const discColor = disc === 'black' ? 'BLACK' : 'WHITE';
            const response = await GameService.getValidMoves(gameId, discColor);
            // Backend returns int[][] - convert to [number, number][]
            return response.data.map((move: number[]) => [move[0], move[1]] as [number, number]);
        } catch (err) {
            console.error('Failed to fetch valid moves:', err);
            return [];
        }
    };

    // Initialize game from backend when component mounts
    useEffect(() => {
        if (initializedRef.current) return;
        initializedRef.current = true;

        const initializeGame = async () => {
            try {
                setLoading(true);

                const response = await GameService.createGame();
                const gameData = response.data;

                console.log('Game created:', gameData);

                const gameId = gameData.gameId || gameData.id;
                if (!gameId) {
                    throw new Error('No game ID in response');
                }

                const validMoves = await fetchValidMoves(gameId, 'black');

                setMatch(prev => ({
                    ...prev,
                    id: gameId,
                    validMoves
                }));

                setCurrentValidMoves(validMoves);
            } catch (err: any) {
                console.error('Failed to create game:', err);
                const errorMsg =
                    err.response?.data?.message ||
                    err.response?.data ||
                    'Failed to create game.';
                setError(typeof errorMsg === 'string' ? errorMsg : JSON.stringify(errorMsg));
            } finally {
                setLoading(false);
            }
        };

        initializeGame();
    }, []);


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

    const handleCellClick = async (row: number, col: number) => {
        setInvalidMoveMessage(null);
        setError(null);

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

        // Check against backend valid moves
        const isValid = currentValidMoves.some(([r, c]) => r === row && c === col);

        if (!isValid) {
            setInvalidMoveMessage('Invalid move! You must flip at least one opponent disc.');
            setTimeout(() => setInvalidMoveMessage(null), 2000);
            return;
        }

        try {
            setLoading(true);

            // Send move to backend
            const response = await GameService.makeMove(
                match.id,
                playerBlack.id.toString(),
                row,
                col
            );

            console.log('Move response:', response.data);

            // Update local state with response (if backend returns updated game state)
            // For now, we'll continue with local logic
            const newBoard = flipDiscs(match.board, row, col, match.currentPlayer);
            const nextPlayer = match.currentPlayer === 'black' ? 'white' : 'black';

            // Fetch valid moves from backend for next player
            const nextValidMoves = await fetchValidMoves(match.id, nextPlayer);

            const blackCount = newBoard.flat().filter(c => c === 'black').length;
            const whiteCount = newBoard.flat().filter(c => c === 'white').length;
            const hasNextPlayerMoves = nextValidMoves.length > 0;

            // Check if current player has moves using local logic as fallback
            const hasCurrentPlayerMoves = getValidMoves(newBoard, match.currentPlayer).length > 0;

            let newStatus: ReversiMatch['status'] = 'InProgress';
            let newCurrentPlayer: 'black' | 'white' = nextPlayer;
            let finalWinnerPopup = false;
            let updatedValidMoves = nextValidMoves;

            if (blackCount + whiteCount === 64 || (!hasNextPlayerMoves && !hasCurrentPlayerMoves)) {
                newStatus = 'Finished';
                finalWinnerPopup = true;
                updatedValidMoves = [];
            } else if (!hasNextPlayerMoves && hasCurrentPlayerMoves) {
                newCurrentPlayer = match.currentPlayer;
                // Fetch valid moves for current player since they get another turn
                updatedValidMoves = await fetchValidMoves(match.id, match.currentPlayer);
            }

            setMatch({
                ...match,
                board: newBoard,
                status: newStatus,
                currentPlayer: newCurrentPlayer,
                validMoves: updatedValidMoves
            });

            setCurrentValidMoves(updatedValidMoves);
            setShowWinner(finalWinnerPopup);
            setLoading(false);

        } catch (err: any) {
            console.error('Failed to make move:', err);
            setError(err.response?.data?.message || 'Failed to make move');
            setLoading(false);
            setTimeout(() => setError(null), 3000);
        }
    };

    const handleNewGame = async () => {
        try {
            setLoading(true);
            const response = await GameService.createGame();
            const gameData = response.data;

            console.log('New game created:', gameData);

            const gameId = gameData.gameId || gameData.id;

            // Fetch initial valid moves
            const validMoves = await fetchValidMoves(gameId, 'black');

            setMatch({
                id: gameId,
                playerBlack,
                playerWhite: secondPlayer,
                board: createInitialBoard(),
                status: 'InProgress',
                currentPlayer: 'black',
                validMoves: validMoves
            });

            setCurrentValidMoves(validMoves);
            setShowWinner(false);
            setInvalidMoveMessage(null);
            setError(null);
            setLoading(false);
        } catch (err) {
            console.error('Failed to create new game:', err);
            setError('Failed to create new game');
            setLoading(false);
        }
    };

    const blackCount = match.board.flat().filter(c => c === 'black').length;
    const whiteCount = match.board.flat().filter(c => c === 'white').length;

    return (
        <div className="reversi-game-page-wrapper">
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="reversi-game-content"
            >
                {loading && (
                    <div className="loading-overlay">
                        <p>Loading...</p>
                    </div>
                )}

                {error && (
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
                        {error}
                    </motion.div>
                )}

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
                        onClick={handleNewGame}
                        className="new-game-button"
                        disabled={loading}
                    >
                        <Gamepad2 size={20} />
                        New Game
                    </button>
                    <button
                        onClick={() => navigate('/game-mode')}
                        className="back-button"
                        disabled={loading}
                    >
                        <ArrowLeft size={20} />
                        Back to Mode Selection
                    </button>
                </div>
            </motion.div>
        </div>
    );
}