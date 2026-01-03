import {Board} from "./Board.tsx";
import type {Player} from "../../models/Player.ts";
import type {Match} from "../../models/Match.ts";
import {SkipForward} from "lucide-react";
import {Button} from "@mui/material"

interface ReversiBoardContainerProps {
    mode: 'player' | 'ai';
    match: Match;
    playerBlack: Player;
    playerWhite: Player;
    blackCount: number;
    whiteCount: number;
    currentValidMoves: [number, number][];
    invalidMove?: { row: number; col: number } | null;
    onCellClick: (row: number, col: number) => void;
    onPass: () => void;
    isPassingMove: boolean;
    isCurrentUsersTurn: boolean | null;
}

function BoardContainer({
                            mode,
                            match,
                            playerBlack,
                            playerWhite,
                            blackCount,
                            whiteCount,
                            currentValidMoves,
                            onCellClick,
                            invalidMove,
                            onPass,
                            isPassingMove,
                            isCurrentUsersTurn
                        }: ReversiBoardContainerProps) {

    const modeLabel = mode === 'player' ? 'Player vs Player' : 'Player vs AI';
    const hasNoValidMoves = currentValidMoves.length === 0;

    return (
        <>
            <div className="game-header">
                <h2>{modeLabel}</h2>
                <div className="score-wrap">
                    <div className={`player-score ${match.currentPlayer === 'black' ? 'current-player' : ''}`}>
                        <div className="disc-icon disc-black"></div>
                        <span className="player-name">{playerBlack.username}: {blackCount}</span>
                    </div>

                    <div className={`player-score ${match.currentPlayer === 'white' ? 'current-player' : ''}`}>
                        <div className="disc-icon disc-white"></div>
                        <span className="player-name">{playerWhite.username}: {whiteCount}</span>
                    </div>
                </div>
            </div>

            <div className="board-wrap">
                <Board
                    boardDto={match.boardDto}
                    validMoves={currentValidMoves}
                    currentPlayer={match.currentPlayer}
                    onCellClick={onCellClick}
                    invalidMove={invalidMove}
                />
            </div>

            {hasNoValidMoves && isCurrentUsersTurn &&(
                <div className="no-moves-alert">
                    <p>No valid moves available. You must pass your turn.</p>
                </div>
            )}

            <div className="game-actions">
                <Button
                    onClick={onPass}
                    disabled={!hasNoValidMoves || isPassingMove || !isCurrentUsersTurn}
                    variant="contained"
                    sx={{
                        backgroundColor: (hasNoValidMoves  && isCurrentUsersTurn) ? '#27ae60' : '#9ca3af',
                        color: '#ffffff',
                        fontWeight: 600,
                        fontSize: '0.95rem',
                        borderRadius: '0.5rem',
                        textTransform: 'none',
                        gap: '0.5rem',
                        transition: 'all 0.2s ease',
                        cursor: hasNoValidMoves && !isPassingMove ? 'pointer' : 'not-allowed',
                        '&:hover': {
                            backgroundColor: (hasNoValidMoves && isCurrentUsersTurn && !isPassingMove) ? '#065841' : '#9ca3af',
                            transform: (hasNoValidMoves && isCurrentUsersTurn && !isPassingMove) ? 'translateY(-2px)' : 'none',
                            boxShadow: (hasNoValidMoves && isCurrentUsersTurn && !isPassingMove) ? '0 4px 12px rgba(22, 163, 74, 0.3)' : 'none',
                        },
                        '&:disabled': {
                            backgroundColor: '#9ca3af',
                            color: '#ffffff',
                        }
                    }}
                    title={isCurrentUsersTurn ? (hasNoValidMoves ? "Pass your turn" : "Can only pass when no moves available") : "It's not your turn"}
                >
                    <SkipForward size={20}/>
                    {isPassingMove ? 'Passing...' : 'Pass Turn'}
                </Button>
            </div>
        </>
    );
}

export default BoardContainer