import { sanitizeProductName } from './sanitizer.js';

export const HISTORY_STORAGE_KEY = 'shelfclash_3d_history';
export const MAX_HISTORY_ITEMS = 12;

export const PACKAGING_SHAPE_LABELS = {
    box: 'Kotak Kemasan',
    bottle: 'Botol',
    pouch: 'Standing Pouch',
    can: 'Kaleng Minuman',
    jar: 'Toples / Jar',
    pump: 'Botol Pump',
};

const VALID_SHAPES = new Set(Object.keys(PACKAGING_SHAPE_LABELS));
const SAFE_DATA_URL_PATTERN = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
const MAX_THUMBNAIL_DATA_URL_LENGTH = 512_000;
const SAFE_HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;

function getStorage(customStorage) {
    if (customStorage) {
        return customStorage;
    }
    if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage;
    }
    return null;
}

/**
 * Validate and normalize a single persisted history record.
 *
 * @param {unknown} raw
 * @returns {{
 *   id: string,
 *   productName: string,
 *   shape: 'box' | 'bottle' | 'pouch',
 *   shapeLabel: string,
 *   contrastScore: number,
 *   sourceType: string,
 *   thumbnailDataUrl: string | null,
 *   timestamp: string
 * } | null}
 */
export function normalizeHistoryEntry(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
        return null;
    }

    const productName = sanitizeProductName(raw.productName).slice(0, 100);
    if (!productName) {
        return null;
    }

    const shape = VALID_SHAPES.has(raw.shape) ? raw.shape : 'box';
    const contrastRaw = Number(raw.contrastScore);
    const contrastScore = Number.isFinite(contrastRaw)
        ? Math.min(100, Math.max(0, Math.round(contrastRaw)))
        : 0;

    const thumbnailDataUrl =
        typeof raw.thumbnailDataUrl === 'string' &&
        raw.thumbnailDataUrl.length <= MAX_THUMBNAIL_DATA_URL_LENGTH &&
        SAFE_DATA_URL_PATTERN.test(raw.thumbnailDataUrl)
            ? raw.thumbnailDataUrl
            : null;

    const timestampDate = raw.timestamp ? new Date(raw.timestamp) : new Date();
    const timestamp = Number.isNaN(timestampDate.getTime())
        ? new Date().toISOString()
        : timestampDate.toISOString();

    const baseColorMode = raw.baseColorMode === 'custom' ? 'custom' : 'auto';
    const baseColor =
        typeof raw.baseColor === 'string' && SAFE_HEX_COLOR_PATTERN.test(raw.baseColor.trim())
            ? raw.baseColor.trim().toLowerCase()
            : null;
    const validFinish = ['matte', 'satin', 'glossy', 'metallic'].includes(raw.finish)
        ? raw.finish
        : 'satin';
    const partColors =
        raw.partColors && typeof raw.partColors === 'object'
            ? {
                  bodyColor: SAFE_HEX_COLOR_PATTERN.test(String(raw.partColors.bodyColor ?? ''))
                      ? String(raw.partColors.bodyColor).toLowerCase()
                      : '#2563eb',
                  topColor: SAFE_HEX_COLOR_PATTERN.test(String(raw.partColors.topColor ?? ''))
                      ? String(raw.partColors.topColor).toLowerCase()
                      : '#0f172a',
                  sideColor: SAFE_HEX_COLOR_PATTERN.test(String(raw.partColors.sideColor ?? ''))
                      ? String(raw.partColors.sideColor).toLowerCase()
                      : '#60a5fa',
                  bottomColor: SAFE_HEX_COLOR_PATTERN.test(String(raw.partColors.bottomColor ?? ''))
                      ? String(raw.partColors.bottomColor).toLowerCase()
                      : '#1e3a8a',
              }
            : null;

    return {
        id:
            typeof raw.id === 'string' && raw.id.trim().length > 0
                ? raw.id.trim().slice(0, 64)
                : `rp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        productName,
        shape,
        shapeLabel: PACKAGING_SHAPE_LABELS[shape],
        contrastScore,
        sourceType: typeof raw.sourceType === 'string' ? raw.sourceType.slice(0, 32) : 'upload',
        baseColorMode: baseColorMode === 'custom' && baseColor ? 'custom' : 'auto',
        baseColor,
        partColors,
        finish: validFinish,
        thumbnailDataUrl,
        timestamp,
    };
}

/**
 * Load sanitized test history array from LocalStorage (`shelfclash_3d_history`).
 *
 * @param {Storage} [customStorage]
 * @returns {Array<ReturnType<typeof normalizeHistoryEntry>>}
 */
export function loadHistory(customStorage) {
    const storage = getStorage(customStorage);
    if (!storage) {
        return [];
    }

    try {
        const rawJson = storage.getItem(HISTORY_STORAGE_KEY);
        if (!rawJson) {
            return [];
        }

        const parsed = JSON.parse(rawJson);
        if (!Array.isArray(parsed)) {
            return [];
        }

        return parsed
            .map((item) => normalizeHistoryEntry(item))
            .filter(Boolean)
            .slice(0, MAX_HISTORY_ITEMS);
    } catch {
        return [];
    }
}

/**
 * Persist a new analysis run into `shelfclash_3d_history` in LocalStorage.
 *
 * @param {object} entryInput
 * @param {Storage} [customStorage]
 * @returns {Array<ReturnType<typeof normalizeHistoryEntry>>}
 */
export function saveHistoryEntry(entryInput, customStorage) {
    const storage = getStorage(customStorage);
    const normalized = normalizeHistoryEntry(entryInput);

    if (!normalized) {
        return loadHistory(storage);
    }

    const existing = loadHistory(storage);
    const updated = [normalized, ...existing].slice(0, MAX_HISTORY_ITEMS);

    if (storage) {
        try {
            storage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
        } catch {
            // Fallback when quota is tight: strip thumbnails from older entries
            const compacted = updated.map((item, idx) =>
                idx === 0 ? item : { ...item, thumbnailDataUrl: null },
            );
            try {
                storage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(compacted));
            } catch {
                // Ignore storage quota failure gracefully
            }
        }
    }

    return updated;
}

/**
 * Clear all stored simulation history under `shelfclash_3d_history`.
 *
 * @param {Storage} [customStorage]
 */
export function clearHistory(customStorage) {
    const storage = getStorage(customStorage);
    if (!storage) {
        return;
    }

    try {
        storage.removeItem(HISTORY_STORAGE_KEY);
    } catch {
        // Ignore storage error gracefully
    }
}

/**
 * Create a lightweight compressed JPEG/PNG data URL thumbnail for local history playback.
 *
 * @param {HTMLCanvasElement} sourceCanvas
 * @returns {string | null}
 */
export function createThumbnailDataUrl(sourceCanvas) {
    if (!sourceCanvas || typeof document === 'undefined') {
        return null;
    }

    try {
        const thumb = document.createElement('canvas');
        const maxDim = 220;
        const scale = Math.min(1, maxDim / Math.max(sourceCanvas.width, sourceCanvas.height));
        thumb.width = Math.max(1, Math.round(sourceCanvas.width * scale));
        thumb.height = Math.max(1, Math.round(sourceCanvas.height * scale));
        const ctx = thumb.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, thumb.width, thumb.height);
        ctx.drawImage(sourceCanvas, 0, 0, thumb.width, thumb.height);
        return thumb.toDataURL('image/jpeg', 0.82);
    } catch {
        return null;
    }
}
