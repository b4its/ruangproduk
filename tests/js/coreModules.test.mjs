import test from 'node:test';
import assert from 'node:assert/strict';

import {
    MAX_PRODUCT_NAME_LENGTH,
    PRODUCT_NAME_MAX_LENGTH_ERROR,
    PRODUCT_NAME_REQUIRED_ERROR,
    sanitizeProductName,
    validateProductName,
} from '../../resources/js/core/sanitizer.js';
import {
    IMAGE_DIMENSION_ERROR,
    INVALID_FILE_ERROR,
    MAX_IMAGE_BYTES,
    MISSING_IMAGE_ERROR,
    detectImageFormatFromBytes,
    parseImageDimensionsFromBytes,
    sanitizeFileName,
    validateImageFile,
} from '../../resources/js/core/fileValidator.js';
import { computeSaliencyMetricsFromRgba } from '../../resources/js/core/saliencyAnalyzer.js';
import {
    HISTORY_STORAGE_KEY,
    MAX_HISTORY_ITEMS,
    clearHistory,
    loadHistory,
    saveHistoryEntry,
} from '../../resources/js/core/historyStore.js';
import {
    buildSafeExportFilename,
    resolveExportBackgroundFill,
} from '../../resources/js/core/imageExporter.js';

function createMemoryStorage() {
    const map = new Map();
    return {
        getItem(key) {
            return map.has(key) ? map.get(key) : null;
        },
        setItem(key, value) {
            map.set(key, String(value));
        },
        removeItem(key) {
            map.delete(key);
        },
    };
}

// Polyfill FileReader in Node for testing validateImageFile end-to-end
if (typeof globalThis.FileReader === 'undefined') {
    globalThis.FileReader = class MockFileReader {
        readAsArrayBuffer(blob) {
            blob.arrayBuffer()
                .then((buffer) => {
                    this.result = buffer;
                    this.onload?.();
                })
                .catch((err) => {
                    this.error = err;
                    this.onerror?.();
                });
        }
    };
}

test('validateProductName rejects empty and whitespace-only names with exact PRD message', () => {
    for (const bad of ['', '   ', '\t\n  ', null, undefined]) {
        const result = validateProductName(bad);
        assert.equal(result.valid, false);
        assert.equal(result.error, PRODUCT_NAME_REQUIRED_ERROR);
    }
});

test('validateProductName enforces 100 character limit and sanitizes XSS tags', () => {
    const xssResult = validateProductName('Kopi <script>alert(1)</script> Liberika');
    assert.equal(xssResult.valid, true);
    assert.equal(xssResult.sanitized.includes('<'), false);
    assert.equal(xssResult.sanitized.includes('>'), false);

    const pureTag = validateProductName('<img src=x onerror=alert(1)>');
    assert.equal(pureTag.valid, false);
    assert.equal(pureTag.error, PRODUCT_NAME_REQUIRED_ERROR);

    const tooLong = 'A'.repeat(MAX_PRODUCT_NAME_LENGTH + 1);
    const lengthResult = validateProductName(tooLong);
    assert.equal(lengthResult.valid, false);
    assert.equal(lengthResult.error, PRODUCT_NAME_MAX_LENGTH_ERROR);

    const validName = validateProductName('  Kopi Liberika Samarinda  ');
    assert.equal(validName.valid, true);
    assert.equal(validName.sanitized, 'Kopi Liberika Samarinda');
    assert.equal(sanitizeProductName('Teh\u0000Melati'), 'Teh Melati');
});

test('detectImageFormatFromBytes verifies genuine PNG, JPEG, and WEBP magic bytes', () => {
    const pngHeader = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    assert.equal(detectImageFormatFromBytes(pngHeader), 'image/png');

    const jpegHeader = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
    assert.equal(detectImageFormatFromBytes(jpegHeader), 'image/jpeg');

    const webpHeader = new Uint8Array([
        0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
    ]);
    assert.equal(detectImageFormatFromBytes(webpHeader), 'image/webp');

    const fakePngFromText = new TextEncoder().encode('Hello plain text masquerading as PNG');
    assert.equal(detectImageFormatFromBytes(fakePngFromText), null);

    const pdfMagic = new TextEncoder().encode('%PDF-1.7\n');
    assert.equal(detectImageFormatFromBytes(pdfMagic), null);

    const riffWav = new Uint8Array([
        0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x41, 0x56, 0x45,
    ]);
    assert.equal(detectImageFormatFromBytes(riffWav), null);
});

test('validateImageFile rejects missing, spoofed extension, and >5 MB files with exact PRD error', async () => {
    const missing = await validateImageFile(null);
    assert.equal(missing.valid, false);
    assert.equal(missing.error, MISSING_IMAGE_ERROR);

    const spoofedFile = new File(['%PDF-1.4 fake png'], 'desain-palsu.png', { type: 'image/png' });
    const spoofRes = await validateImageFile(spoofedFile);
    assert.equal(spoofRes.valid, false);
    assert.equal(spoofRes.error, INVALID_FILE_ERROR);

    const pngHeader = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]);
    const validPng = new File([pngHeader], 'valid.png', { type: 'image/png' });
    const validRes = await validateImageFile(validPng);
    assert.equal(validRes.valid, true);
    assert.equal(validRes.detectedMime, 'image/png');

    const oversized = {
        size: MAX_IMAGE_BYTES + 1,
        slice: () => new Blob([pngHeader]),
    };
    const oversizeRes = await validateImageFile(oversized);
    assert.equal(oversizeRes.valid, false);
    assert.equal(oversizeRes.error, INVALID_FILE_ERROR);

    // Rejects SVG/HTML polyglot disguised as .png
    const svgSpoof = new File(['<svg onload="alert(1)"></svg>'], '../../<script>.png', {
        type: 'image/png',
    });
    const svgRes = await validateImageFile(svgSpoof);
    assert.equal(svgRes.valid, false);
    assert.equal(svgRes.error, INVALID_FILE_ERROR);
    assert.equal(sanitizeFileName('../../<script>.png').includes('/'), false);
    assert.equal(sanitizeFileName('../../<script>.png').includes('<'), false);

    // Rejects PNG decompression bomb declaring 10000x10000 in IHDR
    const pngBomb = new Uint8Array(24);
    pngBomb.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 0);
    pngBomb.set([0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52], 8);
    const dv = new DataView(pngBomb.buffer);
    dv.setUint32(16, 10000, false);
    dv.setUint32(20, 10000, false);
    assert.deepEqual(parseImageDimensionsFromBytes(pngBomb, 'image/png'), {
        width: 10000,
        height: 10000,
    });
    const bombFile = new File([pngBomb], 'bomb.png', { type: 'image/png' });
    const bombRes = await validateImageFile(bombFile);
    assert.equal(bombRes.valid, false);
    assert.equal(bombRes.error, IMAGE_DIMENSION_ERROR);

    // Parses JPEG dimensions even when 0xFF fill bytes precede SOF0
    const paddedJpeg = new Uint8Array([
        0xff, 0xd8, 0xff, 0xff, 0xc0, 0x00, 0x11, 0x08, 0x18, 0x00, 0x18, 0x00, 0x03, 0x01,
    ]);
    assert.deepEqual(parseImageDimensionsFromBytes(paddedJpeg, 'image/jpeg'), {
        width: 6144,
        height: 6144,
    });
});

test('computeSaliencyMetricsFromRgba scores high-contrast packaging higher than flat low-contrast surface', () => {
    const width = 48;
    const height = 48;
    const flatRgba = new Uint8ClampedArray(width * height * 4);
    for (let i = 0; i < width * height; i++) {
        flatRgba[i * 4] = 128;
        flatRgba[i * 4 + 1] = 128;
        flatRgba[i * 4 + 2] = 128;
        flatRgba[i * 4 + 3] = 255;
    }

    const flatMetrics = computeSaliencyMetricsFromRgba(flatRgba, width, height);
    assert.ok(flatMetrics.contrastScore >= 0 && flatMetrics.contrastScore <= 10);

    const richRgba = new Uint8ClampedArray(width * height * 4);
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const idx = (y * width + x) * 4;
            const inFocalBadge = x > 10 && x < 38 && y > 10 && y < 34;
            if (inFocalBadge) {
                const stripe = (x + y) % 4 === 0;
                richRgba[idx] = stripe ? 250 : 255;
                richRgba[idx + 1] = stripe ? 180 : 255;
                richRgba[idx + 2] = stripe ? 20 : 255;
            } else {
                richRgba[idx] = 15;
                richRgba[idx + 1] = 35;
                richRgba[idx + 2] = 95;
            }
            richRgba[idx + 3] = 255;
        }
    }

    const richMetrics = computeSaliencyMetricsFromRgba(richRgba, width, height);
    assert.ok(richMetrics.contrastScore > 60);
    assert.ok(richMetrics.contrastScore <= 100);
    assert.ok(richMetrics.contrastScore > flatMetrics.contrastScore);
});

test('historyStore persists sanitized entries under shelfclash_3d_history and resets cleanly', () => {
    const storage = createMemoryStorage();
    assert.equal(HISTORY_STORAGE_KEY, 'shelfclash_3d_history');

    saveHistoryEntry(
        {
            productName: 'Kopi Liberika Samarinda',
            shape: 'box',
            contrastScore: 86,
            sourceType: 'preset-1',
            baseColorMode: 'custom',
            baseColor: '#059669',
            thumbnailDataUrl: 'data:image/png;base64,AAAA',
        },
        storage,
    );

    const rawSaved = JSON.parse(storage.getItem('shelfclash_3d_history'));
    assert.equal(rawSaved.length, 1);
    assert.equal(rawSaved[0].productName, 'Kopi Liberika Samarinda');
    assert.equal(rawSaved[0].shapeLabel, 'Kotak Kemasan');
    assert.equal(rawSaved[0].contrastScore, 86);
    assert.equal(rawSaved[0].baseColorMode, 'custom');
    assert.equal(rawSaved[0].baseColor, '#059669');

    // Rejects unsafe/malformed data injected into storage
    storage.setItem(
        HISTORY_STORAGE_KEY,
        JSON.stringify([
            { productName: '<script>x</script>', shape: 'box', contrastScore: 50 },
            {
                productName: 'Valid Teh <b>Herbal</b>',
                shape: 'pouch',
                contrastScore: 140,
                thumbnailDataUrl: 'javascript:alert(1)',
            },
        ]),
    );
    const loaded = loadHistory(storage);
    assert.equal(loaded.length, 1);
    assert.equal(loaded[0].productName, 'Valid Teh Herbal');
    assert.equal(loaded[0].contrastScore, 100);
    assert.equal(loaded[0].thumbnailDataUrl, null);

    // Rejects oversized thumbnailDataUrl payloads in localStorage
    storage.setItem(
        HISTORY_STORAGE_KEY,
        JSON.stringify([
            {
                productName: 'Oversized Thumb',
                shape: 'box',
                contrastScore: 80,
                thumbnailDataUrl: `data:image/png;base64,${'A'.repeat(600_000)}`,
            },
        ]),
    );
    const loadedOversized = loadHistory(storage);
    assert.equal(loadedOversized.length, 1);
    assert.equal(loadedOversized[0].thumbnailDataUrl, null);

    // Bounds history size
    for (let i = 0; i < MAX_HISTORY_ITEMS + 5; i++) {
        saveHistoryEntry({ productName: `Produk ${i}`, shape: 'bottle', contrastScore: 70 }, storage);
    }
    assert.equal(loadHistory(storage).length, MAX_HISTORY_ITEMS);

    clearHistory(storage);
    assert.equal(storage.getItem(HISTORY_STORAGE_KEY), null);
    assert.deepEqual(loadHistory(storage), []);
});

test('imageExporter sanitizes download filenames and resolves opaque JPG backgrounds', () => {
    assert.equal(
        buildSafeExportFilename('../../<script>Kopi Arabika</script>', 'box', 'png'),
        'script-kopi-arabika-script-box.png',
    );
    assert.equal(
        buildSafeExportFilename('Teh Melati Premium', 'bottle', 'jpg'),
        'teh-melati-premium-bottle.jpg',
    );
    // Rejects prototype property names and unknown extensions, falling back to png
    assert.equal(
        buildSafeExportFilename('Produk Uji', 'can', 'toString'),
        'produk-uji-can.png',
    );
    assert.equal(
        buildSafeExportFilename('!!!', '', 'png'),
        'ruang-produk-3d.png',
    );

    assert.deepEqual(
        resolveExportBackgroundFill({ format: 'png', backgroundTemplate: 'transparent' }),
        { type: 'transparent' },
    );
    assert.deepEqual(
        resolveExportBackgroundFill({ format: 'jpg', backgroundTemplate: 'transparent' }),
        { type: 'solid', color: '#ffffff' },
    );
});
