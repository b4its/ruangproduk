/**
 * Procedural HTML5 Canvas artwork generator for Ruang Produk guest demo presets
 * and 5 dummy shelf competitors (100% client-side, zero external image dependencies).
 */

function createCanvas(width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas;
}

function drawRoundedRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
}

function drawBarcodeBlock(ctx, x, y, width, height, inkColor = '#0f172a') {
    ctx.fillStyle = '#ffffff';
    drawRoundedRect(ctx, x, y, width, height, 8);
    ctx.fill();

    ctx.fillStyle = inkColor;
    const bars = [3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 4, 2, 1, 2, 3, 1, 2, 2, 1, 3];
    let cursor = x + 12;
    const maxX = x + width - 12;
    let index = 0;
    while (cursor < maxX) {
        const barW = bars[index % bars.length] * 2;
        if (index % 2 === 0 && cursor + barW < maxX) {
            ctx.fillRect(cursor, y + 10, barW, height - 28);
        }
        cursor += barW + 2;
        index++;
    }

    ctx.font = '600 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('8 991234 567890', x + width / 2, y + height - 6);
}

/**
 * Preset 1: Kopi Liberika Borneo — High-contrast navy & electric blue + gold foil seal.
 *
 * @returns {{ id: string, label: string, suggestedName: string, suggestedShape: 'box', canvas: HTMLCanvasElement, dataUrl: string }}
 */
export function generatePresetOne() {
    const w = 900;
    const h = 1120;
    const canvas = createCanvas(w, h);
    const ctx = canvas.getContext('2d');

    // Deep studio navy-blue vertical gradient
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#091534');
    bg.addColorStop(0.52, '#13317a');
    bg.addColorStop(1, '#0b1b44');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle geometric topographic arcs
    ctx.strokeStyle = 'rgba(96, 165, 250, 0.18)';
    ctx.lineWidth = 3;
    for (let r = 180; r <= 780; r += 75) {
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.42, r, 0, Math.PI * 2);
        ctx.stroke();
    }

    // Crisp inner gold-blue frame
    ctx.strokeStyle = '#60a5fa';
    ctx.lineWidth = 4;
    drawRoundedRect(ctx, 42, 42, w - 84, h - 84, 34);
    ctx.stroke();

    // Top origin pill
    ctx.fillStyle = '#f59e0b';
    drawRoundedRect(ctx, 220, 96, w - 440, 56, 28);
    ctx.fill();
    ctx.fillStyle = '#091534';
    ctx.font = '700 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('EDISI KHAS NUSANTARA', w / 2, 132);

    // Central high-contrast cream/white medallion
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(w / 2, 430, 195, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(w / 2, 430, 174, 0, Math.PI * 2);
    ctx.stroke();

    // Vector coffee bean motif inside medallion
    ctx.save();
    ctx.translate(w / 2, 430);
    ctx.rotate(-0.35);
    ctx.fillStyle = '#1e3a8a';
    ctx.beginPath();
    ctx.ellipse(0, 0, 76, 112, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(0, -96);
    ctx.bezierCurveTo(26, -30, -26, 30, 0, 96);
    ctx.stroke();
    ctx.restore();

    // Bold focal brand title
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 84px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('LIBERIKA', w / 2, 725);

    ctx.fillStyle = '#38bdf8';
    ctx.font = '700 44px sans-serif';
    ctx.fillText('SAMARINDA ROAST', w / 2, 785);

    // Flavor note strip
    ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    drawRoundedRect(ctx, 110, 835, w - 220, 86, 18);
    ctx.fill();
    ctx.fillStyle = '#e0f2fe';
    ctx.font = '600 26px sans-serif';
    ctx.fillText('AROMA NANGKA  |  KARAMEL  |  MEDIUM DARK', w / 2, 888);

    // Bottom specs + barcode
    ctx.fillStyle = '#93c5fd';
    ctx.font = '700 28px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('BIJI KOPI PILIHAN', 95, 995);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 42px sans-serif';
    ctx.fillText('NETTO 250g', 95, 1045);

    drawBarcodeBlock(ctx, w - 315, 962, 220, 92, '#091534');

    return {
        id: 'preset-1',
        label: 'Preset Kemasan 1',
        suggestedName: 'Kopi Liberika Samarinda',
        suggestedShape: 'box',
        canvas,
        dataUrl: canvas.toDataURL('image/png'),
    };
}

/**
 * Preset 2: Telang & Madu Hutan — Crisp light ivory & vibrant azure blue botanical label.
 *
 * @returns {{ id: string, label: string, suggestedName: string, suggestedShape: 'pouch', canvas: HTMLCanvasElement, dataUrl: string }}
 */
export function generatePresetTwo() {
    const w = 900;
    const h = 1120;
    const canvas = createCanvas(w, h);
    const ctx = canvas.getContext('2d');

    // Crisp sunlit ivory backdrop
    ctx.fillStyle = '#f8fbff';
    ctx.fillRect(0, 0, w, h);

    // Top azure wave band
    const topGrad = ctx.createLinearGradient(0, 0, w, 320);
    topGrad.addColorStop(0, '#0284c7');
    topGrad.addColorStop(1, '#2563eb');
    ctx.fillStyle = topGrad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w, 0);
    ctx.lineTo(w, 250);
    ctx.quadraticCurveTo(w * 0.5, 340, 0, 250);
    ctx.closePath();
    ctx.fill();

    // Header badge inside wave
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MINUMAN HERBAL EKRAF INDONESIA', w / 2, 95);

    ctx.fillStyle = '#bae6fd';
    ctx.font = '600 22px sans-serif';
    ctx.fillText('100% BUNGA TELANG & MADU HUTAN', w / 2, 138);

    // Botanical blossom illustration
    ctx.save();
    ctx.translate(w / 2, 460);
    const petalColors = ['#1d4ed8', '#2563eb', '#0284c7', '#3b82f6', '#1e40af'];
    for (let i = 0; i < 5; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI * 2) / 5 - Math.PI / 2);
        ctx.fillStyle = petalColors[i];
        ctx.beginPath();
        ctx.ellipse(0, -110, 62, 102, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(0, 0, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // High-contrast product headline
    ctx.fillStyle = '#0f172a';
    ctx.font = '800 78px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TELANG BIRU', w / 2, 728);

    ctx.fillStyle = '#1d4ed8';
    ctx.font = '700 40px sans-serif';
    ctx.fillText('SEDUH MADU ALAMI', w / 2, 785);

    // Certification stamp
    ctx.fillStyle = '#0284c7';
    drawRoundedRect(ctx, 165, 835, w - 330, 74, 37);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 26px sans-serif';
    ctx.fillText('TANPA PENGAWET  •  KAYA ANTIOKSIDAN', w / 2, 881);

    // Bottom footer strip
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 945, w, 175);

    ctx.fillStyle = '#38bdf8';
    ctx.font = '700 24px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('SIAP SEDUH • 15 KANTONG', 80, 1012);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 40px sans-serif';
    ctx.fillText('NETTO 120g', 80, 1066);

    drawBarcodeBlock(ctx, w - 295, 986, 215, 90, '#0f172a');

    return {
        id: 'preset-2',
        label: 'Preset Kemasan 2',
        suggestedName: 'Telang Biru Seduh Madu',
        suggestedShape: 'pouch',
        canvas,
        dataUrl: canvas.toDataURL('image/png'),
    };
}

let cachedCompetitors = null;

/**
 * Generate 5 deterministic dummy competitor packages for the retail shelf simulator.
 *
 * @returns {Array<{ id: string, name: string, subtitle: string, price: string, badge: string, dataUrl: string }>}
 */
export function getCompetitorShelfProducts() {
    if (cachedCompetitors) {
        return cachedCompetitors;
    }

    const specs = [
        {
            id: 'comp-1',
            name: 'KOPI TUBRUK',
            subtitle: 'ROASTED STRONG',
            price: 'Rp 28.500',
            badge: 'KLASIK',
            bgTop: '#450a0a',
            bgBottom: '#7f1d1d',
            accent: '#fbbf24',
            textInk: '#ffffff',
        },
        {
            id: 'comp-2',
            name: 'TEH MELATI',
            subtitle: 'DAUN PILIHAN',
            price: 'Rp 19.000',
            badge: 'SEGAR',
            bgTop: '#064e3b',
            bgBottom: '#047857',
            accent: '#a7f3d0',
            textInk: '#ffffff',
        },
        {
            id: 'comp-3',
            name: 'KERIPIK BALADO',
            subtitle: 'PEDAS MANIS',
            price: 'Rp 16.500',
            badge: 'RENYAH',
            bgTop: '#9a3412',
            bgBottom: '#c2410c',
            accent: '#fde047',
            textInk: '#ffffff',
        },
        {
            id: 'comp-4',
            name: 'JAHE MERAH',
            subtitle: 'HANGAT ALAMI',
            price: 'Rp 24.000',
            badge: 'HERBAL',
            bgTop: '#78350f',
            bgBottom: '#92400e',
            accent: '#fde68a',
            textInk: '#ffffff',
        },
        {
            id: 'comp-5',
            name: 'KAKAO BALI',
            subtitle: '70% DARK CHOC',
            price: 'Rp 34.000',
            badge: 'ARTISAN',
            bgTop: '#1e1b4b',
            bgBottom: '#312e81',
            accent: '#38bdf8',
            textInk: '#ffffff',
        },
    ];

    cachedCompetitors = specs.map((item) => {
        const canvas = createCanvas(260, 340);
        const ctx = canvas.getContext('2d');

        const grad = ctx.createLinearGradient(0, 0, 0, 340);
        grad.addColorStop(0, item.bgTop);
        grad.addColorStop(1, item.bgBottom);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 260, 340);

        ctx.strokeStyle = item.accent;
        ctx.lineWidth = 4;
        drawRoundedRect(ctx, 14, 14, 232, 312, 16);
        ctx.stroke();

        ctx.fillStyle = item.accent;
        drawRoundedRect(ctx, 56, 36, 148, 30, 15);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.font = '700 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(item.badge, 130, 56);

        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        ctx.beginPath();
        ctx.arc(130, 148, 54, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = item.accent;
        ctx.beginPath();
        ctx.arc(130, 148, 30, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = item.textInk;
        ctx.font = '800 22px sans-serif';
        ctx.fillText(item.name, 130, 240);

        ctx.fillStyle = item.accent;
        ctx.font = '700 13px sans-serif';
        ctx.fillText(item.subtitle, 130, 266);

        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        drawRoundedRect(ctx, 44, 286, 172, 26, 8);
        ctx.fill();
        ctx.fillStyle = '#f8fafc';
        ctx.font = '600 12px sans-serif';
        ctx.fillText('PRODUK KOMPETITOR', 130, 303);

        return {
            id: item.id,
            name: item.name,
            subtitle: item.subtitle,
            price: item.price,
            badge: item.badge,
            dataUrl: canvas.toDataURL('image/png'),
        };
    });

    return cachedCompetitors;
}
