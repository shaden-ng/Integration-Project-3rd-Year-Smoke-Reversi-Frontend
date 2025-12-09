import { motion } from "framer-motion";
import {ArrowLeft, Gamepad2 } from "lucide-react";
import { useNavigate } from "react-router";

export function GamePage({
                      mode,
                      playerBlack,
                      playerWhite
                  }: {
    mode: 'player' | 'ai';
    playerBlack: { id: number; username: string };
    playerWhite?: { id: number; username: string };
}) {
    const navigate = useNavigate();

    const modeLabel = mode === 'player' ? 'Player vs Player' : 'Player vs AI';

    return (
        <div className="w-full max-w-4xl">
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white rounded-2xl shadow-2xl p-8"
            >
                <div className="mb-4">
                    <h2 className="text-2xl font-bold text-gray-900">{modeLabel}</h2>
                    <div className="flex gap-4 mt-2 text-sm text-gray-600">
                        <span>⚫ {playerBlack.username}</span>
                        {playerWhite && <span>⚪ {playerWhite.username}</span>}
                        {!playerWhite && <span>⚪ AI</span>}
                    </div>
                </div>

                <div className="bg-gradient-to-br from-green-100 to-emerald-100 rounded-xl p-12 mb-6">
                    <div className="text-center text-gray-600">
                        <Gamepad2 size={64} className="mx-auto mb-4 text-green-600" />
                        <p className="text-lg font-semibold">Game Board Coming Soon!</p>
                        <p className="text-sm mt-2">The Reversi game board will be implemented here.</p>
                    </div>
                </div>

                <button
                    onClick={() => navigate('/game-mode')}
                    className="flex items-center justify-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-semibold transition-all w-full shadow-lg"
                >
                    <ArrowLeft size={20} />
                    Back to Mode Selection
                </button>
            </motion.div>
        </div>
    );
}