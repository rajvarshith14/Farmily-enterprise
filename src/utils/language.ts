export const applyLanguage = (languageCode: string) => {
    try {
        const select = document.querySelector('.goog-te-combo') as HTMLSelectElement | null;
        if (select) {
            select.value = languageCode;
            select.dispatchEvent(new Event('change'));
        }
        localStorage.setItem('farmily-language', languageCode);
    } catch (error) {
        console.error("Error applying language via Google Translate", error);
    }
};

export const getStoredLanguage = (): string | null => {
    return localStorage.getItem('farmily-language');
};
