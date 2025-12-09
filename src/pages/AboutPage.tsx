
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import {useNavigate} from "react-router";
import './AboutPage.scss'; // New SCSS import

export function AboutPage() {
    const navigate = useNavigate();

    return (
        <div className="about-page-wrapper">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="about-page-content"
            >
                <div className="about-card">
                    <h1 className="about-title">About Reversi</h1>

                    <div className="about-text-content">
                        <p>
                            Reversi is a classic strategy board game for two players.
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

                        <div className="tip-box">
                            <p className="tip-header">Quick Tip: </p>
                            <p className="tip-body">Control the corners and edges for strategic advantage!</p>
                            <p className="tip-body">Also try to have a iq higher than 50!</p>

                        </div>
                    </div>

                    <button
                        onClick={() => navigate('/')}
                        className="back-button"
                    >
                        <ArrowLeft size={20} />
                        Back to Menu
                    </button>
                </div>
            </motion.div>
        </div>
    );
}