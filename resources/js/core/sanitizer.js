export const MAX_PRODUCT_NAME_LENGTH = 100;

export const PRODUCT_NAME_REQUIRED_ERROR = 'Nama produk wajib diisi sebelum menjalankan simulasi.';
export const PRODUCT_NAME_MAX_LENGTH_ERROR = 'Nama produk maksimal 100 karakter.';

/**
 * Strip control characters and HTML tags/brackets so untrusted text cannot execute as markup.
 * Display callers must still assign strings via textContent rather than innerHTML.
 *
 * @param {unknown} rawValue
 * @returns {string}
 */
export function sanitizeProductName(rawValue) {
    const asString = String(rawValue ?? '');

    return asString
        .replace(/[\u0000-\u001F\u007F]/g, ' ')
        .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
        .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
        .replace(/<[^>]*>/g, '')
        .replace(/[<>]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
}

/**
 * Validate and sanitize product name input according to Ruang Produk security rules.
 *
 * @param {unknown} rawValue
 * @returns {{ valid: boolean, sanitized: string, error: string | null }}
 */
export function validateProductName(rawValue) {
    const rawTrimmed = String(rawValue ?? '').trim();

    if (rawTrimmed.length === 0) {
        return {
            valid: false,
            sanitized: '',
            error: PRODUCT_NAME_REQUIRED_ERROR,
        };
    }

    const sanitized = sanitizeProductName(rawTrimmed);

    if (sanitized.length === 0) {
        return {
            valid: false,
            sanitized: '',
            error: PRODUCT_NAME_REQUIRED_ERROR,
        };
    }

    if (rawTrimmed.length > MAX_PRODUCT_NAME_LENGTH || sanitized.length > MAX_PRODUCT_NAME_LENGTH) {
        return {
            valid: false,
            sanitized: sanitized.slice(0, MAX_PRODUCT_NAME_LENGTH),
            error: PRODUCT_NAME_MAX_LENGTH_ERROR,
        };
    }

    return {
        valid: true,
        sanitized,
        error: null,
    };
}

/**
 * Assign text safely to a DOM node without HTML interpretation.
 *
 * @param {Element | null} element
 * @param {unknown} value
 */
export function setSafeText(element, value) {
    if (element) {
        element.textContent = String(value ?? '');
    }
}
