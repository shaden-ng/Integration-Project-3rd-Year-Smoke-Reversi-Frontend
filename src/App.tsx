import { BrowserRouter, Route, Routes } from 'react-router-dom';
import {MainMenuPage} from "./pages/MainMenuPage.tsx";
import {AboutPage} from "./pages/AboutPage.tsx";
import {GameModePage} from "./pages/GameModePage.tsx";
import {GamePage} from "./pages/GamePage.tsx";
import './App.scss';
import {QueryClient, QueryClientProvider} from "@tanstack/react-query";

export default function App() {
    const BLACK_PLAYER_ID = '11111111-1111-0000-0000-000000000001';
    const WHITE_PLAYER_ID = '22222222-2222-0000-0000-000000000002';

    const demoMatch = {
        playerBlack: { id: BLACK_PLAYER_ID, username: "AnonymousBlack" },
        playerWhite: { id: WHITE_PLAYER_ID, username: "AnonymousWhite" },
    };
    const queryClient = new QueryClient();

    return (
        <div className="app-main-layout">
            <QueryClientProvider client={queryClient}>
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
            </QueryClientProvider>
        </div>
    );
}