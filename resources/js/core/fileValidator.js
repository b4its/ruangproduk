export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_IMAGE_DIMENSION = 4096;
export const MAX_IMAGE_PIXELS = 16_777_216; // 16 MP decompression-bomb guard

export const INVALID_FILE_ERROR =
    'Format berkas tidak valid atau ukuran melebihi 5 MB. Unggah gambar PNG, JPG, atau WEBP asli.';
export const MISSING_IMAGE_ERROR =
    'Silakan pilih desain preset atau unggah gambar 2D (PNG, JPG, WEBP) terlebih dahulu.';
export const IMAGE_DIMENSION_ERROR =
    'Dimensi gambar terlalu besar (maksimal 4096x4096 px / 16 MP) demi keamanan memori browser.';

const POLYGLOT_PREFIXES = ['<svg', '<html', '<!doctype', '<?xml', '<?php', '<script', '%pdf-'];

/**
 * Sanitize an uploaded filename to prevent path traversal, control chars, or XSS.
 *
 * @param {unknown} rawName
 * @returns {string}
 */
export function sanitizeFileName(rawName) {
    return String(rawName ?? 'desain-kemasan')
        .replace(/[\u0000-\u001F\u007F]/g, '')
        .replace(/[/\\<>:"|?*]/g, '_')
        .trim()
        .slice(0, 120) || 'desain-kemasan';
}

/**
 * Reject active markup/script/PDF headers even if disguised with an image extension.
 *
 * @param {Uint8Array} bytes
 * @returns {boolean}
 */
export function containsDangerousHeaderPrefix(bytes) {
    if (!(bytes instanceof Uint8Array) || bytes.length === 0) {
        return false;
    }
    const sampleLen = Math.min(bytes.length, 64);
    let ascii = '';
    for (let i = 0; i < sampleLen; i++) {
        ascii += String.fromCharCode(bytes[i]);
    }
    const normalized = ascii.trimStart().toLowerCase();
    return POLYGLOT_PREFIXES.some((prefix) => normalized.startsWith(prefix));
}

/**
 * Inspect leading file magic bytes to identify genuine PNG, JPEG, or WEBP files.
 *
 * @param {Uint8Array} bytes
 * @returns {'image/png' | 'image/jpeg' | 'image/webp' | null}
 */
export function detectImageFormatFromBytes(bytes) {
    if (!(bytes instanceof Uint8Array) || bytes.length < 4) {
        return null;
    }

    if (containsDangerousHeaderPrefix(bytes)) {
        return null;
    }

    // PNG: 89 50 4E 47 (plus 0D 0A 1A 0A when 8+ bytes are available)
    const hasPngPrefix =
        bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
    if (hasPngPrefix) {
        if (bytes.length >= 8) {
            const hasFullPngSig =
                bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a;
            return hasFullPngSig ? 'image/png' : null;
        }
        return 'image/png';
    }

    // JPEG: FF D8 FF
    const hasJpegPrefix = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    if (hasJpegPrefix) {
        return 'image/jpeg';
    }

    // WEBP: 52 49 46 46 ("RIFF") and bytes 8..11 "WEBP" when 12+ bytes are available
    const hasRiffPrefix =
        bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46;
    if (hasRiffPrefix) {
        if (bytes.length >= 12) {
            const hasWebpFourCc =
                bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50;
            return hasWebpFourCc ? 'image/webp' : null;
        }
        return 'image/webp';
    }

    return null;
}

/**
 * Parse intrinsic image dimensions from binary headers before full pixel decoding
 * to mitigate decompression-bomb (pixel-flood) CVEs.
 *
 * @param {Uint8Array} bytes
 * @param {'image/png' | 'image/jpeg' | 'image/webp'} mime
 * @returns {{ width: number, height: number } | null}
 */
export function parseImageDimensionsFromBytes(bytes, mime) {
    if (!(bytes instanceof Uint8Array)) {
        return null;
    }

    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

    if (mime === 'image/png' && bytes.length >= 24) {
        // IHDR chunk starts at byte 12 ('IHDR'), width at 16, height at 20
        const isIhdr =
            bytes[12] === 0x49 && bytes[13] === 0x48 && bytes[14] === 0x44 && bytes[15] === 0x52;
        if (!isIhdr) {
            return null;
        }
        return {
            width: view.getUint32(16, false),
            height: view.getUint32(20, false),
        };
    }

    if (mime === 'image/jpeg') {
        let offset = 2;
        while (offset + 4 < bytes.length) {
            if (bytes[offset] !== 0xff) {
                offset++;
                continue;
            }
            const marker = bytes[offset + 1];
            if (marker === 0xff) {
                offset++;
                continue;
            }
            // SOF0 (0xC0), SOF1 (0xC1), SOF2 (0xC2), SOF3 (0xC3)
            if (marker >= 0xc0 && marker <= 0xc3 && offset + 9 < bytes.length) {
                return {
                    height: view.getUint16(offset + 5, false),
                    width: view.getUint16(offset + 7, false),
                };
            }
            if (marker === 0xd9 || marker === 0xda) {
                break;
            }
            if (marker === 0x00 || (marker >= 0xd0 && marker <= 0xd8)) {
                offset += 2;
                continue;
            }
            const segmentLen = view.getUint16(offset + 2, false);
            if (segmentLen < 2) {
                break;
            }
            offset += 2 + segmentLen;
        }
        return null;
    }

    if (mime === 'image/webp' && bytes.length >= 30) {
        // VP8X extended header
        if (bytes[12] === 0x56 && bytes[13] === 0x50 && bytes[14] === 0x38 && bytes[15] === 0x58) {
            const widthMinusOne = bytes[24] | (bytes[25] << 8) | (bytes[26] << 16);
            const heightMinusOne = bytes[27] | (bytes[28] << 8) | (bytes[29] << 16);
            return { width: widthMinusOne + 1, height: heightMinusOne + 1 };
        }
        // VP8L lossless
        if (bytes[12] === 0x56 && bytes[13] === 0x50 && bytes[14] === 0x38 && bytes[15] === 0x4c) {
            const bits = view.getUint32(21, true);
            const width = (bits & 0x3fff) + 1;
            const height = ((bits >> 14) & 0x3fff) + 1;
            return { width, height };
        }
        // VP8 lossy
        if (bytes[12] === 0x56 && bytes[13] === 0x50 && bytes[14] === 0x38 && bytes[15] === 0x20) {
            if (bytes[23] === 0x9d && bytes[24] === 0x01 && bytes[25] === 0x2a) {
                return {
                    width: view.getUint16(26, true) & 0x3fff,
                    height: view.getUint16(28, true) & 0x3fff,
                };
            }
        }
    }

    return null;
}

/**
 * Read the leading bytes of a Blob/File using FileReader as required by browser validation policy.
 *
 * @param {Blob} file
 * @param {number} byteCount
 * @returns {Promise<Uint8Array>}
 */
export function readFileHeaderBytes(file, byteCount = 65536) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            if (reader.result instanceof ArrayBuffer) {
                resolve(new Uint8Array(reader.result));
            } else {
                reject(new Error('Gagal membaca header berkas.'));
            }
        };
        reader.onerror = () => reject(reader.error || new Error('Gagal membaca berkas.'));
        reader.readAsArrayBuffer(file.slice(0, byteCount));
    });
}

/**
 * Validate uploaded image size (<= 5 MB), true binary magic bytes, and safe pixel dimensions.
 *
 * @param {File | null | undefined} file
 * @returns {Promise<{ valid: boolean, detectedMime: string | null, safeName: string, error: string | null }>}
 */
export async function validateImageFile(file) {
    if (!file) {
        return {
            valid: false,
            detectedMime: null,
            safeName: '',
            error: MISSING_IMAGE_ERROR,
        };
    }

    const safeName = sanitizeFileName(file.name);

    if (typeof file.size !== 'number' || file.size <= 0 || file.size > MAX_IMAGE_BYTES) {
        return {
            valid: false,
            detectedMime: null,
            safeName,
            error: INVALID_FILE_ERROR,
        };
    }

    try {
        const headerBytes = await readFileHeaderBytes(file, 65536);
        const detectedMime = detectImageFormatFromBytes(headerBytes);

        if (!detectedMime) {
            return {
                valid: false,
                detectedMime: null,
                safeName,
                error: INVALID_FILE_ERROR,
            };
        }

        const dims = parseImageDimensionsFromBytes(headerBytes, detectedMime);
        if (dims) {
            if (
                dims.width <= 0 ||
                dims.height <= 0 ||
                dims.width > MAX_IMAGE_DIMENSION ||
                dims.height > MAX_IMAGE_DIMENSION ||
                dims.width * dims.height > MAX_IMAGE_PIXELS
            ) {
                return {
                    valid: false,
                    detectedMime: null,
                    safeName,
                    error: IMAGE_DIMENSION_ERROR,
                };
            }
        }

        return {
            valid: true,
            detectedMime,
            safeName,
            error: null,
        };
    } catch {
        return {
            valid: false,
            detectedMime: null,
            safeName,
            error: INVALID_FILE_ERROR,
        };
    }
}

/**
 * Format file byte sizes cleanly for UI readouts.
 *
 * @param {number} bytes
 * @returns {string}
 */
export function formatFileSize(bytes) {
    if (!Number.isFinite(bytes) || bytes < 0) {
        return '0 B';
    }
    if (bytes < 1024) {
        return `${bytes} B`;
    }
    if (bytes < 1024 * 1024) {
        return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
