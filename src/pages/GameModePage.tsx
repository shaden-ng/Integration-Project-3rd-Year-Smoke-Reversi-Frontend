import {Outlet, useLocation, useNavigate } from "react-router";
import { GameModeSelector } from "../components/gameModeSelector/GameModeSelector.tsx";
import { useCreateGame } from "../hooks/useGame.ts";

export function GameModePage() {
    const navigate = useNavigate();
    const location = useLocation();
    const { createGameAsync } = useCreateGame();

    const showSelector = location.pathname === '/game-mode';

    const handleVsPlayer = async () => {
        try {
            const response = await createGameAsync();
            if (response.gameId) {
                navigate(`/game-mode/game-vs-player/${response.gameId}`);
            }
        } catch (err) {
            console.error('Failed to create game:', err);
        }
    };

    const handleVsAI = async () => {
        try {
            const response = await createGameAsync();
            if (response.gameId) {
                navigate(`/game-mode/game-vs-ai/${response.gameId}`);
            }
        } catch (err) {
            console.error('Failed to create AI game:', err);
        }
    };

    return (
        <>
            {showSelector && (
                <GameModeSelector
                    onVsPlayer={handleVsPlayer}
                    onVsAI={handleVsAI}
                    onBack={() => navigate('/')}
                />
            )}
            <Outlet />
        </>
    );
}
