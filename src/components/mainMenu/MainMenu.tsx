
import { motion } from "framer-motion";
import {Gamepad2, Info} from "lucide-react";
import './MainMenu.scss';

export function MainMenu({ onStart, onAbout }: { onStart: () => void; onAbout: () => void }) {
    const menuItems = [
        { label: 'Play Game', icon: Gamepad2, action: onStart },
        { label: 'About', icon: Info, action: onAbout },
    ];

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="main-menu-wrapper"
        >
            <div className="main-menu-card">
                <div className="menu-content">
                    <div>
                        <h1 className="menu-title">Reversi</h1>
                        <p className="menu-subtitle">The best strategy game you have ever played.</p>
                    </div>

                    <div className="menu-items">
                        {menuItems.map((item) => (
                            <button
                                key={item.label}
                                onClick={item.action}
                                className="menu-button"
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