import { motion } from "framer-motion";
import {ArrowLeft, Cpu, Users} from "lucide-react";

export function GameModeSelector({
                              onVsPlayer,
                              onVsAI,
                              onBack
                          }: {
    onVsPlayer: () => void;
    onVsAI: () => void;
    onBack: () => void;
}) {
    const modes = [
        {
            label: 'Player vs Player',
            description: 'Play against a friend locally',
            icon: Users,
            action: onVsPlayer,
            color: 'from-blue-500 to-blue-600'
        },
        {
            label: 'Player vs AI',
            description: 'Challenge the computer',
            icon: Cpu,
            action: onVsAI,
            color: 'from-purple-500 to-purple-600'
        },
    ];

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-md"
        >
            <div className="bg-white rounded-2xl shadow-2xl p-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">Select Game Mode</h1>

                <div className="flex flex-col gap-4 mb-6">
                    {modes.map((mode) => (
                        <button
                            key={mode.label}
                            onClick={mode.action}
                            className="group relative overflow-hidden rounded-xl p-6 bg-gradient-to-r text-white shadow-lg hover:shadow-xl transition-all transform hover:scale-105 active:scale-95"
                        >
                            <div className={`absolute inset-0 bg-gradient-to-r ${mode.color}`}></div>
                            <div className="relative flex items-center gap-4">
                                <div className="bg-white/20 p-3 rounded-lg">
                                    <mode.icon size={32} />
                                </div>
                                <div className="text-left">
                                    <div className="font-bold text-lg">{mode.label}</div>
                                    <div className="text-sm text-white/90">{mode.description}</div>
                                </div>
                            </div>
                        </button>
                    ))}
                </div>

                <button
                    onClick={onBack}
                    className="flex items-center justify-center gap-2 px-6 py-3 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-xl font-semibold transition-all w-full"
                >
                    <ArrowLeft size={20} />
                    Back to Menu
                </button>
            </div>
        </motion.div>
    );
}