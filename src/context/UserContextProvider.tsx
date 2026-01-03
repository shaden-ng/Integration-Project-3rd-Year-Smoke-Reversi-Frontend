import { useState, useEffect, type ReactNode } from "react";
import Keycloak from 'keycloak-js';
import { UserContext } from "./UserContext.ts";
import type { Player } from "../models/Player";
import {addAccessTokenToAuthHeader, removeAccessTokenFromAuthHeader} from "../services/auth.ts";

const keycloakConfig = {
    url: import.meta.env.VITE_KC_URL || 'http://localhost:8180',
    realm: import.meta.env.VITE_KC_REALM || 'smoke',
    clientId: import.meta.env.VITE_KC_CLIENT_ID || 'reversi',
};

const keycloak = new Keycloak(keycloakConfig);

export const UserContextProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<Player | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        keycloak.init({
            onLoad: 'check-sso',
            checkLoginIframe: false,
            pkceMethod: 'S256',
            // redirectUri: 'http://localhost:5175/',

        }).then((authenticated) => {
            if (authenticated && keycloak.tokenParsed) {

                addAccessTokenToAuthHeader(keycloak.token);

                const authenticatedUser: Player = {
                    id: keycloak.tokenParsed.sub || '',
                    username: keycloak.tokenParsed.preferred_username ||
                             keycloak.tokenParsed.given_name ||
                             'Player',
                };
                console.log(keycloak.token);
                setUser(authenticatedUser);
                setIsLoading(false);
            } else {
                keycloak.login();
            }
        }).catch((error) => {
            console.error('Keycloak init failed:', error);
            setIsLoading(false);
        });

        keycloak.onTokenExpired = async () => {
            try {
                const refreshed = await keycloak.updateToken(30);
                if (refreshed) {
                    addAccessTokenToAuthHeader(keycloak.token);
                }
            } catch {
                removeAccessTokenFromAuthHeader();
                keycloak.login();
            }
        };

    }, []);

    return (
        <UserContext.Provider value={{ user, isLoading, setUser }}>
            {children}
        </UserContext.Provider>
    );
};