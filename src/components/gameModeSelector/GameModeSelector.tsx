
import { motion } from "framer-motion";
import {ArrowLeft, Cpu, Users} from "lucide-react";
import './GameModeSelector.scss';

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
            colorClass: 'mode-color-blue'
        },
        {
            label: 'Player vs AI',
            description: 'Challenge the computer',
            icon: Cpu,
            action: onVsAI,
            colorClass: 'mode-color-purple'
        },
    ];

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="game-mode-wrapper"
        >
            <div className="game-mode-card">
                <h1 className="mode-title">Select Game Mode</h1>

                <div className="mode-list">
                    {modes.map((mode) => (
                        <button
                            key={mode.label}
                            onClick={mode.action}
                            className="mode-button"
                        >
                            <div className={`mode-button-gradient ${mode.colorClass}`}></div>
                            <div className="mode-content-inner">
                                <div className="mode-icon-container">
                                    <mode.icon size={32} />
                                </div>
                                <div className="mode-text-content">
                                    <div className="mode-label">{mode.label}</div>
                                    <div className="mode-description">{mode.description}</div>
                                </div>
                            </div>
                        </button>
                    ))}
                </div>

                <button
                    onClick={onBack}
                    className="back-button"
                >
                    <ArrowLeft size={20} />
                    Back to Menu
                </button>
            </div>
        </motion.div>
    );
}