import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import {useNavigate} from "react-router";

export function AboutPage() {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-gradient-to-br from-green-900 via-green-800 to-emerald-900 flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-2xl"
            >
                <div className="bg-white rounded-2xl shadow-2xl p-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-4">About Reversi</h1>

                    <div className="space-y-4 text-gray-700 leading-relaxed">
                        <p>
                            Reversi, also known as Othello, is a classic strategy board game for two players.
                            The game is played on an 8×8 board with 64 discs that are black on one side and white on the other.
                        </p>

                        <p>
                            Players take turns placing discs on the board with their assigned color facing up.
                            During a play, any discs of the opponent's color that are in a straight line and bounded
                            by the disc just placed and another disc of the current player's color are turned over to the current player's color.
                        </p>

                        <p>
                            The objective is to have the majority of discs turned to display your color when the last
                            playable empty square is filled. The player with the most discs of their color on the board wins!
                        </p>

                        <div className="bg-green-50 border-l-4 border-green-600 p-4 rounded">
                            <p className="font-semibold text-green-900">Quick Tip:</p>
                            <p className="text-green-800">Control the corners and edges for strategic advantage!</p>
                        </div>
                    </div>

                    <button
                        onClick={() => navigate('/')}
                        className="mt-6 flex items-center justify-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-semibold transition-all w-full shadow-lg"
                    >
                        <ArrowLeft size={20} />
                        Back to Menu
                    </button>
                </div>
            </motion.div>
        </div>
    );
}