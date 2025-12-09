import {Outlet, useLocation, useNavigate } from "react-router";
import { GameModeSelector } from "../components/gameModeSelector/GameModeSelector.tsx";

export function GameModePage() {
    const navigate = useNavigate();
    const location = useLocation();

    const showSelector = location.pathname === '/game-mode';

    return (
        <>
            {showSelector && (
                <GameModeSelector
                    onVsPlayer={() => navigate('/game-mode/game-vs-player')}
                    onVsAI={() => navigate('/game-mode/game-vs-ai')}
                    onBack={() => navigate('/')}
                />
            )}
            <Outlet />
        </>
    );
}