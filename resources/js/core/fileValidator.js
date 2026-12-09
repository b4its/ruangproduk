export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export const INVALID_FILE_ERROR =
    'Format berkas tidak valid atau ukuran melebihi 5 MB. Unggah gambar PNG, JPG, atau WEBP asli.';
export const MISSING_IMAGE_ERROR =
    'Silakan pilih desain preset atau unggah gambar 2D (PNG, JPG, WEBP) terlebih dahulu.';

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
 * Read the leading bytes of a Blob/File using FileReader as required by browser validation policy.
 *
 * @param {Blob} file
 * @param {number} byteCount
 * @returns {Promise<Uint8Array>}
 */
export function readFileHeaderBytes(file, byteCount = 12) {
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
 * Validate uploaded image size (<= 5 MB) and true binary magic bytes.
 *
 * @param {File | null | undefined} file
 * @returns {Promise<{ valid: boolean, detectedMime: string | null, error: string | null }>}
 */
export async function validateImageFile(file) {
    if (!file) {
        return {
            valid: false,
            detectedMime: null,
            error: MISSING_IMAGE_ERROR,
        };
    }

    if (typeof file.size !== 'number' || file.size <= 0 || file.size > MAX_IMAGE_BYTES) {
        return {
            valid: false,
            detectedMime: null,
            error: INVALID_FILE_ERROR,
        };
    }

    try {
        const headerBytes = await readFileHeaderBytes(file, 12);
        const detectedMime = detectImageFormatFromBytes(headerBytes);

        if (!detectedMime) {
            return {
                valid: false,
                detectedMime: null,
                error: INVALID_FILE_ERROR,
            };
        }

        return {
            valid: true,
            detectedMime,
            error: null,
        };
    } catch {
        return {
            valid: false,
            detectedMime: null,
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
