export const MAX_EXPORT_DIMENSION = 4096;

export const EXPORT_FORMATS = {
    png: {
        mime: 'image/png',
        extension: 'png',
        quality: undefined,
    },
    jpg: {
        mime: 'image/jpeg',
        extension: 'jpg',
        quality: 0.92,
    },
};

function getExportSpec(format) {
    return typeof format === 'string' && Object.hasOwn(EXPORT_FORMATS, format)
        ? EXPORT_FORMATS[format]
        : null;
}

/**
 * Build a strictly sanitized download filename using an alphanumeric/hyphen allowlist
 * to prevent path traversal, control-character injection, or extension spoofing.
 *
 * @param {unknown} productName
 * @param {unknown} shape
 * @param {'png' | 'jpg'} format
 * @returns {string}
 */
export function buildSafeExportFilename(productName, shape, format = 'png') {
    const spec = getExportSpec(format) ?? EXPORT_FORMATS.png;

    const toSlug = (val) =>
        String(val ?? '')
            .normalize('NFKD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '');

    const nameSlug = toSlug(productName).slice(0, 48) || 'ruang-produk-3d';
    const shapeSlug = toSlug(shape).slice(0, 16);
    const base = shapeSlug ? `${nameSlug}-${shapeSlug}` : nameSlug;

    return `${base}.${spec.extension}`;
}

/**
 * Resolve background fill colors for 2D export compositing.
 * Returns null only when PNG + transparent backdrop is requested.
 *
 * @param {{ format: 'png' | 'jpg', backgroundTemplate: string, isDark?: boolean, accentHex?: string }} options
 * @returns {{ type: 'transparent' } | { type: 'solid', color: string } | { type: 'gradient', top: string, bottom: string }}
 */
export function resolveExportBackgroundFill({
    format,
    backgroundTemplate,
    isDark = false,
    accentHex = '#2563eb',
}) {
    if (backgroundTemplate === 'transparent') {
        return format === 'png'
            ? { type: 'transparent' }
            : { type: 'solid', color: '#ffffff' };
    }

    if (backgroundTemplate === 'blue-gradient') {
        return isDark
            ? { type: 'gradient', top: '#0b1c3e', bottom: '#1d4ed8' }
            : { type: 'gradient', top: '#dbeafe', bottom: '#93c5fd' };
    }

    if (backgroundTemplate === 'boutique-warm') {
        return isDark
            ? { type: 'gradient', top: '#271a0c', bottom: '#451a03' }
            : { type: 'gradient', top: '#fffbeb', bottom: '#fde68a' };
    }

    if (backgroundTemplate === 'studio-grid') {
        return { type: 'solid', color: isDark ? '#091224' : '#eff6ff' };
    }

    // Default 'product' template
    const safeHex = /^#[0-9a-fA-F]{6}$/.test(String(accentHex ?? '')) ? accentHex : '#2563eb';
    return isDark
        ? { type: 'gradient', top: '#070f21', bottom: '#112244' }
        : { type: 'gradient', top: '#f8fbff', bottom: safeHex === '#2563eb' ? '#dbeafe' : '#e0f2fe' };
}

/**
 * Composite the WebGL canvas onto a bounded 2D canvas with the appropriate background.
 *
 * @param {HTMLCanvasElement} sourceCanvas
 * @param {{ format?: 'png' | 'jpg', backgroundTemplate?: string, isDark?: boolean, accentHex?: string }} options
 * @returns {HTMLCanvasElement}
 */
export function compositeExportCanvas(
    sourceCanvas,
    { format = 'png', backgroundTemplate = 'product', isDark = false, accentHex = '#2563eb' } = {},
) {
    const spec = getExportSpec(format);
    if (!spec) {
        throw new Error('Format ekspor tidak didukung. Gunakan PNG atau JPG.');
    }

    const srcW = Math.max(1, sourceCanvas.width || 640);
    const srcH = Math.max(1, sourceCanvas.height || 460);
    const scale = Math.min(1, MAX_EXPORT_DIMENSION / Math.max(srcW, srcH));
    const width = Math.max(1, Math.round(srcW * scale));
    const height = Math.max(1, Math.round(srcH * scale));

    const out = document.createElement('canvas');
    out.width = width;
    out.height = height;

    const ctx = out.getContext('2d');
    if (!ctx) {
        throw new Error('Gagal menyiapkan kanvas ekspor 2D.');
    }

    const fill = resolveExportBackgroundFill({
        format: spec.extension,
        backgroundTemplate,
        isDark,
        accentHex,
    });

    if (fill.type === 'solid') {
        ctx.fillStyle = fill.color;
        ctx.fillRect(0, 0, width, height);
    } else if (fill.type === 'gradient') {
        const grad = ctx.createLinearGradient(0, 0, 0, height);
        grad.addColorStop(0, fill.top);
        grad.addColorStop(1, fill.bottom);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
    }

    ctx.drawImage(sourceCanvas, 0, 0, width, height);
    return out;
}

/**
 * Export a 2D canvas to a PNG or JPG download using an ephemeral Blob URL.
 *
 * @param {HTMLCanvasElement} exportCanvas
 * @param {{ filename: string, format: 'png' | 'jpg' }} options
 * @returns {Promise<void>}
 */
export function downloadCanvasAsImage(exportCanvas, { filename, format }) {
    const spec = getExportSpec(format);
    if (!spec) {
        return Promise.reject(new Error('Format ekspor tidak didukung.'));
    }

    return new Promise((resolve, reject) => {
        exportCanvas.toBlob(
            (blob) => {
                if (!blob) {
                    reject(new Error('Gagal membuat berkas gambar dari kanvas 3D.'));
                    return;
                }

                const blobUrl = URL.createObjectURL(blob);
                try {
                    const link = document.createElement('a');
                    link.href = blobUrl;
                    link.download = filename;
                    link.rel = 'noopener noreferrer';
                    link.style.display = 'none';
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    resolve();
                } catch (err) {
                    reject(err);
                } finally {
                    window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
                }
            },
            spec.mime,
            spec.quality,
        );
    });
}
