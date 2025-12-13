import type { CellValue } from "../../models/ReversiMatch.ts";
import './ReversiBoard.scss';

interface ReversiBoardProps {
    board: CellValue[][];
    validMoves: [number, number][];
    currentPlayer: 'black' | 'white';
    userColor: 'black' | 'white';
    onCellClick: (row: number, col: number) => void;
}

export function ReversiBoard({ board, validMoves, currentPlayer, userColor, onCellClick }: ReversiBoardProps) {

    const isValidMove = (r: number, c: number) =>
        validMoves.some(([vr, vc]) => vr === r && vc === c);

    return (
        <div className="reversi-board">
            {board.map((row, r) =>
                row.map((cell, c) => {
                    const isMoveValid = isValidMove(r, c);

                    let cellClasses = "reversi-cell";
                    if (isMoveValid && currentPlayer === userColor) {
                        cellClasses += " valid-move-highlight";
                    }

                    return (
                        <div
                            key={`${r}-${c}`}
                            onClick={() => onCellClick(r, c)}
                            className={cellClasses}
                        >
                            {cell && (
                                <div
                                    key={`disc-${r}-${c}-${cell}`}
                                    className={`disc ${cell === 'black' ? 'disc-black' : 'disc-white'}`}
                                ></div>
                            )}
                            {!cell && isMoveValid && currentPlayer === userColor && (
                                <div className="valid-move-indicator"></div>
                            )}
                        </div>
                    );
                })
            )}
        </div>
    );
}