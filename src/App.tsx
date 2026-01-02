import {BrowserRouter, Route, Routes} from 'react-router-dom';
import {MainMenuPage} from "./pages/MainMenuPage.tsx";
import {AboutPage} from "./pages/AboutPage.tsx";
import {GameModePage} from "./pages/GameModePage.tsx";
import {GamePage} from "./pages/GamePage.tsx";
import './App.scss';
import {QueryClient, QueryClientProvider} from "@tanstack/react-query";
import {useContext} from "react";
import {UserContext} from "./context/UserContext.ts";
import {UserContextProvider} from "./context/UserContextProvider.tsx";
import {MatchPage} from "./pages/MatchPage.tsx";

const queryClient = new QueryClient();

export default function App() {
    return (
        <QueryClientProvider client={queryClient}>
            <BrowserRouter>
                <UserContextProvider>
                    <AppContent/>
                </UserContextProvider>
            </BrowserRouter>
        </QueryClientProvider>
    );
}

function AppContent() {
    const standaloneMatch = {
        playerBlack: { id: '11111111-1111-0000-0000-000000000001', username: "AnonymousBlack" },
        playerWhite: { id: '22222222-2222-0000-0000-000000000002', username: "AnonymousWhite" },
    };

    const {user} = useContext(UserContext);

    if (!user) {
        return <p>Logging in</p>;
    }

    return (
        <div className="app-main-layout">
            <QueryClientProvider client={queryClient}>
                <Routes>
                    <Route path="/" element={<MainMenuPage/>}/>
                    <Route path="/about" element={<AboutPage/>}/>
                    <Route path="/game-mode" element={<GameModePage/>}>
                        <Route
                            path="game-vs-player/:gameInstanceId"
                            element={
                                <GamePage
                                    mode="player"
                                    playerBlack={standaloneMatch.playerBlack}
                                    playerWhite={standaloneMatch.playerWhite}
                                />
                            }
                        />
                        <Route
                            path="game-vs-ai/:gameInstanceId"
                            element={
                                <GamePage
                                    mode="ai"
                                    playerBlack={standaloneMatch.playerBlack} //might need refactoring for platform integration
                                    playerWhite={standaloneMatch.playerWhite}
                                />
                            }
                        />
                    </Route>
                    <Route
                        path="/play/:gameInstanceId"
                        element={<MatchPage mode="player"/>}
                    />
                </Routes>
            </QueryClientProvider>
        </div>
    );
}