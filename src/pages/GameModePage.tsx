import {Outlet, useLocation, useNavigate } from "react-router";
import { GameModeSelector } from "../components/GameModeSelector";

export function GameModePage() {
    const navigate = useNavigate();
    const location = useLocation();

    const showSelector = location.pathname === '/game-mode';

    return (
        <div className="min-h-screen bg-gradient-to-br from-green-900 via-green-800 to-emerald-900 flex items-center justify-center p-4">
            {showSelector && (
                <GameModeSelector
                    onVsPlayer={() => navigate('/game-mode/game-vs-player')}
                    onVsAI={() => navigate('/game-mode/game-vs-ai')}
                    onBack={() => navigate('/')}
                />
            )}
            <Outlet />
        </div>
    );
}