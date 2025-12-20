import { Board } from "./Board.tsx";
import type {Player} from "../../models/Player.ts";
import type {Match} from "../../models/Match.ts";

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
}

export function BoardContainer({
                                          mode,
                                          match,
                                          playerBlack,
                                          playerWhite,
                                          blackCount,
                                          whiteCount,
                                          currentValidMoves,
                                          onCellClick,
                                          invalidMove
                                      }: ReversiBoardContainerProps) {

    const modeLabel = mode === 'player' ? 'Player vs Player' : 'Player vs AI';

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
        </>
    );
}