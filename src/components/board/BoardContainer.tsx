import { Board } from "./Board.tsx";
import type {Player, PlayerColor} from "../../models/Player.ts";
import type {Match} from "../../models/Match.ts";

interface ReversiBoardContainerProps {
    mode: 'player' | 'ai';
    match: Match;
    playerBlack: Player;
    playerWhite: Player;
    blackCount: number;
    whiteCount: number;
    userColor: PlayerColor;
    currentValidMoves: [number, number][];
    onCellClick: (row: number, col: number) => void;
}

export function BoardContainer({
                                          mode,
                                          match,
                                          playerBlack,
                                          playerWhite,
                                          blackCount,
                                          whiteCount,
                                          userColor,
                                          currentValidMoves,
                                          onCellClick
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
                    userColor={userColor}
                    onCellClick={onCellClick}
                />
            </div>
        </>
    );
}