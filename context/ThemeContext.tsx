import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Colors from '../constants/colors';

interface Theme {
    background: string;
    card: string;
    text: string;
    primary: string;
    accent: string;
    border: string;
    textSecondary: string;
    success: string;
    error: string;
}

interface ThemeContextType {
    isDarkMode: boolean;
    toggleTheme: () => void;
    theme: Theme;
}

export const ThemeContext = createContext<ThemeContextType>({
    isDarkMode: false,
    toggleTheme: () => { },
    theme: {
        background: Colors.background,
        card: Colors.card,
        text: Colors.text,
        primary: Colors.primary,
        accent: Colors.accent,
        border: '#ccc',
        textSecondary: Colors.textSecondary,
        success: Colors.success,
        error: Colors.error,
    },
});

interface ThemeContextProviderProps {
    children: ReactNode;
}

export const ThemeContextProvider: React.FC<ThemeContextProviderProps> = ({ children }) => {
    const systemScheme = useColorScheme();
    const [isDarkMode, setIsDarkMode] = useState<boolean>(systemScheme === 'dark');

    useEffect(() => {
        loadTheme();
    }, []);

    const loadTheme = async () => {
        const storedTheme = await AsyncStorage.getItem('theme');
        if (storedTheme) {
            setIsDarkMode(storedTheme === 'dark');
        }
    };

    const toggleTheme = async () => {
        const newMode = !isDarkMode;
        setIsDarkMode(newMode);
        await AsyncStorage.setItem('theme', newMode ? 'dark' : 'light');
    };

    const theme: Theme = {
        background: isDarkMode ? '#111827' : Colors.background, // Gray 900
        card: isDarkMode ? '#1F2937' : Colors.card, // Gray 800
        text: isDarkMode ? '#F9FAFB' : Colors.text, // Gray 50
        primary: Colors.primary,
        accent: Colors.accent,
        border: isDarkMode ? '#374151' : '#E5E7EB', // Gray 700 : Gray 200
        textSecondary: isDarkMode ? '#9CA3AF' : Colors.textSecondary, // Gray 400
        success: Colors.success,
        error: Colors.error,
    };

    const value: ThemeContextType = {
        isDarkMode,
        toggleTheme,
        theme,
    };

    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};
