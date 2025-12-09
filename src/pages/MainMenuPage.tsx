import {useNavigate} from "react-router";
import {MainMenu} from "../components/mainMenu/MainMenu.tsx";

export function MainMenuPage() {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-gradient-to-br from-green-900 via-green-800 to-emerald-900 flex items-center justify-center p-4">
            <MainMenu
                onStart={() => navigate('/game-mode')}
                onAbout={() => navigate('/about')}
            />
        </div>
    );
}