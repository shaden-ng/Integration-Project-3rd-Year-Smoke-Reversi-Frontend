import { motion, AnimatePresence } from "framer-motion";
import { Trophy, Medal } from "lucide-react";
import type { Player } from "../models/Player";
import "./EndGame.scss";

interface GameEndModalProps {
    isOpen: boolean;
    winner: "BLACK" | "WHITE" | "DRAW" | null;
    blackPlayer: Player;
    whitePlayer: Player;
    blackScore: number;
    whiteScore: number;
}

export function EndGame({
                                 isOpen,
                                 winner,
                                 blackPlayer,
                                 whitePlayer,
                                 blackScore,
                                 whiteScore
                             }: GameEndModalProps) {
    if (!isOpen || !winner) return null;

    const isDraw = winner === "DRAW";
    const winnerPlayer = winner === "BLACK" ? blackPlayer : whitePlayer;
    const winnerScore = winner === "BLACK" ? blackScore : whiteScore;
    const loserScore = winner === "BLACK" ? whiteScore : blackScore;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="game-end-overlay"
            >
                <motion.div
                    initial={{ scale: 0.8, opacity: 0, y: 50 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.8, opacity: 0, y: 50 }}
                    transition={{ type: "spring", damping: 25, stiffness: 300 }}
                    className="game-end-modal"
                >
                    <motion.div
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ delay: 0.2, type: "spring", damping: 10 }}
                        className="trophy-container"
                    >
                        {isDraw ? (
                            <Medal size={64} className="trophy-icon draw" />
                        ) : (
                            <Trophy size={64} className="trophy-icon winner" />
                        )}
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="game-end-title"
                    >
                        {isDraw ? "It's a Draw!" : "Game Over!"}
                    </motion.h1>

                    {!isDraw && (
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.4 }}
                            className="winner-name"
                        >
                            {winnerPlayer.username} Wins!
                        </motion.p>
                    )}

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="final-scores"
                    >
                        <div className="score-card">
                            <div className={`player-info ${winner === "BLACK" ? "winner-highlight" : ""}`}>
                                <div className="disc-icon disc-black"></div>
                                <div>
                                    <p className="player-label">{blackPlayer.username}</p>
                                    <p className="score-value">{blackScore}</p>
                                </div>
                            </div>
                        </div>

                        <div className="score-divider">VS</div>

                        <div className="score-card">
                            <div className={`player-info ${winner === "WHITE" ? "winner-highlight" : ""}`}>
                                <div className="disc-icon disc-white"></div>
                                <div>
                                    <p className="player-label">{whitePlayer.username}</p>
                                    <p className="score-value">{whiteScore}</p>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    {!isDraw && (
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.6 }}
                            className="score-difference"
                        >
                            Won by {Math.abs(winnerScore - loserScore)} points
                        </motion.p>
                    )}

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.7 }}
                        className="action-buttons"
                    >
                    </motion.div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}