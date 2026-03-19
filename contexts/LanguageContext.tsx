import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { translations } from '../translations';

export type Language = 'en' | 'hi' | 'te';

interface LanguageContextType {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: string, replacements?: { [key: string]: string | number }) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    const savedLang = localStorage.getItem('farmily_language');
    return (savedLang === 'en' || savedLang === 'hi' || savedLang === 'te') ? savedLang : 'en';
  });

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = (lang: Language) => {
    localStorage.setItem('farmily_language', lang);
    setLanguageState(lang);
  };

  const t = (key: string, replacements?: { [key: string]: string | number }): string => {
    const keys = key.split('.');
    let result: any = translations[language];
    let fallbackResult: any = translations.en;
    let keyFound = true;
    let fallbackKeyFound = true;

    for (const k of keys) {
      if (result !== undefined) {
        result = result[k];
      } else {
        keyFound = false;
      }
      
      if (fallbackResult !== undefined) {
        fallbackResult = fallbackResult[k];
      } else {
        fallbackKeyFound = false;
      }
    }

    if (!keyFound || result === undefined) {
        result = fallbackKeyFound ? fallbackResult : key;
    }
    
    let strResult = String(result);

    if (replacements) {
        for (const placeholder in replacements) {
            strResult = strResult.replace(new RegExp(`{{${placeholder}}}`, 'g'), String(replacements[placeholder]));
        }
    }
    
    return strResult;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useTranslation = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useTranslation must be used within a LanguageProvider');
  }
  return context;
};
