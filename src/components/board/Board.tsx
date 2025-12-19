import './Board.scss';
import type {PlayerColor} from "../../models/Player.ts";
import type {CellValue} from "../../models/Match.ts";

interface ReversiBoardProps {
    boardDto: CellValue[][];
    validMoves: [number, number][];
    currentPlayer: PlayerColor;
    onCellClick: (row: number, col: number) => void;
    invalidMove?: { row: number; col: number } | null;
}

export function Board({ boardDto, validMoves, onCellClick, invalidMove }: ReversiBoardProps) {

    const isValidMove = (r: number, c: number) =>
        validMoves.some(([vr, vc]) => vr === r && vc === c);

    return (
        <div className="reversi-board">
            {boardDto.map((row, r) =>
                row.map((cell, c) => {

                    const isMoveValid = isValidMove(r, c);

                    let cellClasses = "reversi-cell";
                    if (isMoveValid ) {
                        cellClasses += " valid-move-highlight";
                    }

                    if (invalidMove?.row === r && invalidMove?.col === c) {
                        cellClasses += " invalid-move";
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
                            {!cell && isMoveValid &&  (
                                <div className="valid-move-indicator"></div>
                            )}
                        </div>
                    );
                })
            )}
        </div>
    );
}