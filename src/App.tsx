import { BrowserRouter, Route, Routes } from 'react-router-dom';
import {MainMenuPage} from "./pages/MainMenuPage.tsx";
import {AboutPage} from "./pages/AboutPage.tsx";
import {GameModePage} from "./pages/GameModePage.tsx";
import {GamePage} from "./pages/GamePage.tsx";
import './App.scss';

export default function App() {
    const demoMatch = {
        playerBlack: { id: 1, username: "Alice" },
        playerWhite: { id: 2, username: "Bob" },
    };

    return (
        <div className="app-main-layout">
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<MainMenuPage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/game-mode" element={<GameModePage />}>
                        <Route
                            path="game-vs-player"
                            element={
                                <GamePage
                                    mode="player"
                                    playerBlack={demoMatch.playerBlack}
                                    playerWhite={demoMatch.playerWhite}
                                />
                            }
                        />
                        <Route
                            path="game-vs-ai"
                            element={
                                <GamePage
                                    mode="ai"
                                    playerBlack={demoMatch.playerBlack}
                                />
                            }
                        />
                    </Route>
                </Routes>
            </BrowserRouter>
        </div>
    );
}