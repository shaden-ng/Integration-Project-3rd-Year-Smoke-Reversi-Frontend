import { createContext } from "react";
import type { Player } from "../models/Player";

export interface UserContextType {
    user: Player | null;
    isLoading: boolean;
    setUser: (user: Player) => void;
}

export const UserContext = createContext<UserContextType>({
    user: null,
    isLoading: true,
    setUser: () => {},
});
