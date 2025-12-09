import { motion } from "framer-motion";
import {ArrowLeft, Gamepad2 } from "lucide-react";

export function GamePlaceholder({ mode, onBack }: { mode: string; onBack: () => void }) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="w-full max-w-2xl"
        >
            <div className="bg-white rounded-2xl shadow-2xl p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">{mode}</h2>

                <div className="bg-gradient-to-br from-green-100 to-emerald-100 rounded-xl p-12 mb-6">
                    <div className="text-center text-gray-600">
                        <Gamepad2 size={64} className="mx-auto mb-4 text-green-600" />
                        <p className="text-lg font-semibold">Game Board Coming Soon!</p>
                        <p className="text-sm mt-2">The Reversi game board will be implemented here.</p>
                    </div>
                </div>

                <button
                    onClick={onBack}
                    className="flex items-center justify-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-semibold transition-all w-full shadow-lg"
                >
                    <ArrowLeft size={20} />
                    Back to Mode Selection
                </button>
            </div>
        </motion.div>
    );
}