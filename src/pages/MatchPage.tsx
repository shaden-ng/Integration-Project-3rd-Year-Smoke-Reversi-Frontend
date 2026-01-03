import { useGame} from "../hooks/useGame.ts";
import '../components/board/Board.scss'
import {useParams} from "react-router";
import {useContext} from "react";
import {UserContext} from "../context/UserContext.ts";
import {GamePage} from "./GamePage.tsx";

export function MatchPage(){
    const { user, isLoading: userLoading } = useContext(UserContext);
    const { gameInstanceId } = useParams<{ gameInstanceId: string }>();
    const { gameDto, isLoading: gameLoading } = useGame(gameInstanceId!);

    if (userLoading || gameLoading) {
        return (<p>Loading game...</p>);
    }

    if (!user) {
        return (<p>Not authenticated</p>);
    }

    if (!gameDto) {
        return (<p>Game not found</p>);
    }

    // Determine if current user is black or white
    const isUserBlack = gameDto.blackPlayer.playerId === user.id;
    const isUserWhite = gameDto.whitePlayer.playerId === user.id;

    if (!isUserBlack && !isUserWhite) {
        return (<p>You are not part of this game</p>);
    }

    const hasAiPLayer = (gameDto.blackPlayer.isAi) || (gameDto.whitePlayer.isAi);

    if (hasAiPLayer){
        return <GamePage mode={"ai"} />;
    }

    return <GamePage mode={"player"} />;
}