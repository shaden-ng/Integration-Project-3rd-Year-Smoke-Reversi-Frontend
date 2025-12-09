import {useNavigate} from "react-router";
import {MainMenu} from "../components/mainMenu/MainMenu.tsx";

export function MainMenuPage() {
    const navigate = useNavigate();

    return (
            <MainMenu
                onStart={() => navigate('/game-mode')}
                onAbout={() => navigate('/about')}
            />
    );
}