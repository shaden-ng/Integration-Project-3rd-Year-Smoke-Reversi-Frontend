import type {BoardDto} from "../BoardDto.ts";
import type {DiscColor, GameStatus} from "../Game.ts";

export interface GameState {
    gameId?: string;
    id?: string;
    boardDto: BoardDto;
    currentTurn: DiscColor;
    gameStatus: GameStatus;
}