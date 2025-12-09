import { motion } from "framer-motion";
import {Gamepad2, Info} from "lucide-react";

export function MainMenu({ onStart, onAbout }: { onStart: () => void; onAbout: () => void }) {
    const menuItems = [
        { label: 'Play Game', icon: Gamepad2, action: onStart },
        { label: 'About', icon: Info, action: onAbout },
    ];

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-md"
        >
            <div className="bg-white rounded-2xl shadow-2xl p-8">
                <div className="flex flex-col gap-6 text-center">
                    <div>
                        <h1 className="text-4xl font-bold text-gray-900 mb-2">Reversi</h1>
                        <p className="text-gray-600">The Classic Strategy Game</p>
                    </div>

                    <div className="flex flex-col gap-3">
                        {menuItems.map((item) => (
                            <button
                                key={item.label}
                                onClick={item.action}
                                className="flex items-center justify-center gap-3 px-6 py-4 bg-green-600 hover:bg-green-700 text-white rounded-xl font-semibold transition-all transform hover:scale-105 active:scale-95 shadow-lg"
                            >
                                <item.icon size={24} />
                                {item.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </motion.div>
    );
}