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
    const pollingIntervalRef = useRef<number | null>(null);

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
            return response.data.map((move: number[]) => [move[0], move[1]] as [number, number]);
        } catch (err) {
            console.error('Failed to fetch valid moves:', err);
            return [];
        }
    };

    // Poll game state from backend
    const pollGameState = async (gameId: string) => {
        try {
            const response = await GameService.getGame(gameId);
            const gameState = response.data;

            console.log('Polled game state:', gameState);

            if (!gameState || !gameState.boardDto || !gameState.boardDto.cells) {
                console.warn('Game state or board is missing:', gameState);
                return;
            }


            // Convert backend board format to frontend format
            const backendCells = gameState.boardDto.cells;
            const newBoard: CellValue[][] = backendCells.map((row: (string | null)[]) =>
                row.map((cell: string | null) => {
                    if (cell === 'BLACK') return 'black';
                    if (cell === 'WHITE') return 'white';
                    return null;
                })
            );

            const currentPlayer = gameState.currentTurn === 'BLACK' ? 'black' : 'white';
            const status = gameState.gameStatus === 'FINISHED' ? 'Finished' : 'InProgress';

            const validMoves = status === 'InProgress'
                ? await fetchValidMoves(gameId, currentPlayer)
                : [];

            setMatch(prev => ({
                ...prev,
                board: newBoard,
                currentPlayer,
                status,
                validMoves
            }));

            setCurrentValidMoves(validMoves);

            if (status === 'Finished') {
                setShowWinner(true);
                if (pollingIntervalRef.current !== null) {
                    clearInterval(pollingIntervalRef.current);
                    pollingIntervalRef.current = null;
                }
            }

        } catch (err) {
            console.error('Failed to poll game state:', err);
        }
    };

    // Initialize game from backend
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
                    currentPlayer: 'black',
                    validMoves
                }));

                setCurrentValidMoves(validMoves);

                pollingIntervalRef.current = window.setInterval(() => {
                    pollGameState(gameId);
                }, 2000);

            } catch (err: unknown) {
                console.error('Failed to create game:', err);
                const errorMsg = err && typeof err === 'object' && 'response' in err
                    ? (err.response as { data?: { message?: string } }).data?.message || 'Failed to create game.'
                    : 'Failed to create game.';
                setError(typeof errorMsg === 'string' ? errorMsg : JSON.stringify(errorMsg));
            } finally {
                setLoading(false);
            }
        };

        initializeGame();

        return () => {
            if (pollingIntervalRef.current !== null) {
                clearInterval(pollingIntervalRef.current);
                pollingIntervalRef.current = null;
            }
        };
    }, []);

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

        const isValid = currentValidMoves.some(([r, c]) => r === row && c === col);

        if (!isValid) {
            setInvalidMoveMessage('Invalid move! You must flip at least one opponent disc.');
            setTimeout(() => setInvalidMoveMessage(null), 2000);
            return;
        }

        try {
            setLoading(true);

            const response = await GameService.makeMove(
                match.id,
                playerBlack.id.toString(),
                row,
                col
            );

            console.log('Move response:', response.data);

            await pollGameState(match.id);

        } catch (err: unknown) {
            console.error('Failed to make move:', err);
            const errorMsg = err && typeof err === 'object' && 'response' in err
                ? (err.response as { data?: { message?: string } }).data?.message || 'Failed to make move'
                : 'Failed to make move';
            setError(errorMsg);
            setTimeout(() => setError(null), 3000);
        } finally {
            setLoading(false);
        }
    };

    const handleNewGame = async () => {
        try {
            setLoading(true);

            if (pollingIntervalRef.current !== null) {
                clearInterval(pollingIntervalRef.current);
                pollingIntervalRef.current = null;
            }

            const response = await GameService.createGame();
            const gameData = response.data;

            console.log('New game created:', gameData);

            const gameId = gameData.gameId || gameData.id;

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

            pollingIntervalRef.current = window.setInterval(() => {
                pollGameState(gameId);
            }, 2000);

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