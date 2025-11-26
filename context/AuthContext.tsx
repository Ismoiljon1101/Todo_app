import React, { createContext, useState, useEffect, ReactNode } from 'react';
import * as SecureStore from 'expo-secure-store';

interface AuthContextType {
    token: string | null;
    isAuthenticated: boolean;
    authenticate: (token: string) => void;
    logout: () => void;
}

export const AuthContext = createContext<AuthContextType>({
    token: null,
    isAuthenticated: false,
    authenticate: (token: string) => { },
    logout: () => { },
});

interface AuthContextProviderProps {
    children: ReactNode;
}

const AuthContextProvider: React.FC<AuthContextProviderProps> = ({ children }) => {
    const [authToken, setAuthToken] = useState<string | null>(null);

    useEffect(() => {
        async function fetchToken() {
            const storedToken = await SecureStore.getItemAsync('token');
            if (storedToken) {
                setAuthToken(storedToken);
            }
        }
        fetchToken();
    }, []);

    const authenticate = (token: string) => {
        setAuthToken(token);
        SecureStore.setItemAsync('token', token);
    };

    const logout = () => {
        setAuthToken(null);
        SecureStore.deleteItemAsync('token');
    };

    const value: AuthContextType = {
        token: authToken,
        isAuthenticated: !!authToken,
        authenticate: authenticate,
        logout: logout,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContextProvider;
