import React, { createContext, useContext, useState, useEffect } from 'react';
import { translations } from '../locales/translations';
import { useAuth } from './AuthContext';

const LanguageContext = createContext(null);

export const LanguageProvider = ({ children }) => {
    const { user, updateLanguage } = useAuth();

    // Default to 'es', check localStorage
    const [language, setLanguageState] = useState(() => {
        const saved = localStorage.getItem('appLanguage');
        return saved || 'es';
    });

    // Sync from database to local state when Auth changes
    useEffect(() => {
        if (user && user.language) {
            setLanguageState(user.language);
            localStorage.setItem('appLanguage', user.language);
        }
    }, [user?.language]);

    // Update both local state, localStorage, and Supabase optionally
    const setLanguage = async (lang) => {
        setLanguageState(lang);
        localStorage.setItem('appLanguage', lang);
        
        if (user && updateLanguage) {
            updateLanguage(lang).catch(err => console.error('Failed pushing language to DB', err));
        }
    };

    const t = (key) => {
        return translations[language][key] || key;
    };

    return (
        <LanguageContext.Provider value={{ language, setLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => useContext(LanguageContext);
