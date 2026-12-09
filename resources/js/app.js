import {
    Archive,
    ArrowDown,
    ArrowRight,
    Box,
    CupSoda,
    Milk,
    Moon,
    Package,
    Palette,
    Play,
    RotateCw,
    ShieldCheck,
    ShoppingBag,
    Sparkles,
    SprayCan,
    Store,
    Sun,
    createIcons,
} from 'lucide';
import { ThemeManager } from './core/themeManager.js';

document.addEventListener('DOMContentLoaded', async () => {
    if (document.getElementById('studio-render-form')) {
        const { RuangProdukStudio } = await import('./ui/studioController.js');
        const studio = new RuangProdukStudio();
        studio.init();
        return;
    }

    createIcons({
        icons: {
            Archive,
            ArrowDown,
            ArrowRight,
            Box,
            CupSoda,
            Milk,
            Moon,
            Package,
            Palette,
            Play,
            RotateCw,
            ShieldCheck,
            ShoppingBag,
            Sparkles,
            SprayCan,
            Store,
            Sun,
        },
    });

    const themeBtn = document.getElementById('theme-toggle-btn');
    const themeManager = new ThemeManager((theme) => {
        themeBtn?.setAttribute('aria-pressed', String(theme === 'dark'));
    });
    if (themeBtn) {
        themeBtn.setAttribute('aria-pressed', String(themeManager.isDark()));
        themeBtn.addEventListener('click', () => themeManager.toggle());
    }
});
