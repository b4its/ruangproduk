export const THEME_STORAGE_KEY = 'ruang_produk_theme';

/**
 * Determine initial theme preference ('light' | 'dark').
 *
 * @returns {'light' | 'dark'}
 */
export function resolveInitialTheme() {
    try {
        const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
        if (saved === 'dark' || saved === 'light') {
            return saved;
        }
    } catch {
        // Ignore storage restrictions in strict private browsing
    }

    if (typeof window !== 'undefined' && window.matchMedia) {
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }

    return 'light';
}

/**
 * Apply theme class to document root and notify listeners (e.g., Three.js backdrop).
 */
export class ThemeManager {
    constructor(onChange = null) {
        this.onChange = onChange;
        this.theme = resolveInitialTheme();
        this.apply(this.theme, false);
    }

    isDark() {
        return this.theme === 'dark';
    }

    apply(theme, persist = true) {
        this.theme = theme === 'dark' ? 'dark' : 'light';
        const isDark = this.theme === 'dark';

        if (typeof document !== 'undefined') {
            document.documentElement.classList.toggle('dark', isDark);
            document.documentElement.dataset.theme = this.theme;
        }

        if (persist) {
            try {
                window.localStorage.setItem(THEME_STORAGE_KEY, this.theme);
            } catch {
                // Ignore storage errors
            }
        }

        if (typeof this.onChange === 'function') {
            this.onChange(this.theme);
        }
    }

    toggle() {
        this.apply(this.isDark() ? 'light' : 'dark', true);
        return this.theme;
    }
}
