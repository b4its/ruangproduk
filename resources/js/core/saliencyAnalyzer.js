/**
 * Client-side visual saliency heatmap & luminance contrast engine.
 * Pure pixel math lives in computeSaliencyMetricsFromRgba so it can run in both
 * browser canvases and deterministic Node unit tests.
 */

function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
}

/**
 * Fast separable 2D box blur on a Float32Array plane.
 *
 * @param {Float32Array} src
 * @param {number} width
 * @param {number} height
 * @param {number} radius
 * @returns {Float32Array}
 */
function boxBlurFloat(src, width, height, radius) {
    const temp = new Float32Array(width * height);
    const dst = new Float32Array(width * height);
    const diameter = radius * 2 + 1;

    // Horizontal pass
    for (let y = 0; y < height; y++) {
        const rowOffset = y * width;
        let acc = 0;
        for (let k = -radius; k <= radius; k++) {
            const x = clamp(k, 0, width - 1);
            acc += src[rowOffset + x];
        }
        for (let x = 0; x < width; x++) {
            temp[rowOffset + x] = acc / diameter;
            const prevX = clamp(x - radius, 0, width - 1);
            const nextX = clamp(x + radius + 1, 0, width - 1);
            acc += src[rowOffset + nextX] - src[rowOffset + prevX];
        }
    }

    // Vertical pass
    for (let x = 0; x < width; x++) {
        let acc = 0;
        for (let k = -radius; k <= radius; k++) {
            const y = clamp(k, 0, height - 1);
            acc += temp[y * width + x];
        }
        for (let y = 0; y < height; y++) {
            dst[y * width + x] = acc / diameter;
            const prevY = clamp(y - radius, 0, height - 1);
            const nextY = clamp(y + radius + 1, 0, height - 1);
            acc += temp[nextY * width + x] - temp[prevY * width + x];
        }
    }

    return dst;
}

/**
 * Build qualitative insight message based on luminance contrast score (0-100).
 *
 * @param {number} score
 * @returns {{ tierLabel: string, summary: string }}
 */
export function describeContrastScore(score) {
    if (score >= 75) {
        return {
            tierLabel: 'Sangat Menonjol',
            summary:
                'Hierarki visual kuat: judul, elemen utama, dan latar kemasan memiliki pemisahan kontras tinggi sehingga cepat tertangkap mata di etalase.',
        };
    }

    if (score >= 50) {
        return {
            tierLabel: 'Cukup Baik',
            summary:
                'Keterbacaan kemasan sudah baik, namun menambah kontras pada judul utama atau segel merek akan meningkatkan daya tarik pandangan sekilas.',
        };
    }

    return {
        tierLabel: 'Perlu Ditingkatkan',
        summary:
            'Kontras visual cenderung datar sehingga elemen merek berisiko tenggelam di rak. Pertimbangkan latar lebih bersih atau warna tipografi lebih kontras.',
    };
}

/**
 * Compute luminance contrast score (0-100), sub-metrics, and normalized 2D saliency grid
 * directly from RGBA byte buffer.
 *
 * @param {Uint8ClampedArray | Uint8Array} rgba
 * @param {number} width
 * @param {number} height
 * @returns {{
 *   contrastScore: number,
 *   dynamicRangeScore: number,
 *   typographyClarityScore: number,
 *   focalPopScore: number,
 *   tierLabel: string,
 *   summary: string,
 *   saliencyMap: Float32Array,
 *   width: number,
 *   height: number
 * }}
 */
export function computeSaliencyMetricsFromRgba(rgba, width, height) {
    const pixelCount = width * height;
    const luminance = new Float32Array(pixelCount);
    const rgOpponent = new Float32Array(pixelCount);
    const byOpponent = new Float32Array(pixelCount);
    const histogram = new Uint32Array(256);

    let lumSum = 0;

    for (let i = 0; i < pixelCount; i++) {
        const idx = i * 4;
        const alpha = (rgba[idx + 3] ?? 255) / 255;
        // Composite transparent regions onto neutral light canvas background
        const r = ((rgba[idx] * alpha + 245 * (1 - alpha)) / 255);
        const g = ((rgba[idx + 1] * alpha + 245 * (1 - alpha)) / 255);
        const b = ((rgba[idx + 2] * alpha + 245 * (1 - alpha)) / 255);

        const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        luminance[i] = lum;
        rgOpponent[i] = r - g;
        byOpponent[i] = 0.5 * (r + g) - b;
        lumSum += lum;

        const bucket = clamp(Math.round(lum * 255), 0, 255);
        histogram[bucket]++;
    }

    // Compute p10 & p95 luminance percentiles
    const p10Target = Math.floor(pixelCount * 0.1);
    const p95Target = Math.floor(pixelCount * 0.95);
    let cumulative = 0;
    let p10Lum = 0;
    let p95Lum = 0;
    let foundP10 = false;

    for (let b = 0; b < 256; b++) {
        cumulative += histogram[b];
        if (!foundP10 && cumulative >= p10Target) {
            p10Lum = b / 255;
            foundP10 = true;
        }
        if (cumulative >= p95Target) {
            p95Lum = b / 255;
            break;
        }
    }

    const lumMean = lumSum / Math.max(1, pixelCount);
    let lumSqDiff = 0;
    for (let i = 0; i < pixelCount; i++) {
        const diff = luminance[i] - lumMean;
        lumSqDiff += diff * diff;
    }
    const rmsContrast = Math.sqrt(lumSqDiff / Math.max(1, pixelCount));

    // Edge gradient density (Sobel-like finite difference)
    const edges = new Float32Array(pixelCount);
    let edgeSum = 0;
    for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
            const idx = y * width + x;
            const gx = luminance[idx + 1] - luminance[idx - 1];
            const gy = luminance[idx + width] - luminance[idx - width];
            const mag = Math.min(1, Math.sqrt(gx * gx + gy * gy) * 1.4);
            edges[idx] = mag;
            edgeSum += mag;
        }
    }
    const meanEdge = edgeSum / Math.max(1, pixelCount);

    // Multi-scale surround contrast for saliency
    const lumBlur = boxBlurFloat(luminance, width, height, Math.max(3, Math.round(width * 0.06)));
    const rgBlur = boxBlurFloat(rgOpponent, width, height, Math.max(3, Math.round(width * 0.06)));
    const byBlur = boxBlurFloat(byOpponent, width, height, Math.max(3, Math.round(width * 0.06)));
    const edgeBlur = boxBlurFloat(edges, width, height, 2);

    const rawSaliency = new Float32Array(pixelCount);
    let maxSaliency = 0;
    let saliencySum = 0;

    for (let y = 0; y < height; y++) {
        const ny = (y / Math.max(1, height - 1) - 0.45) * 2;
        for (let x = 0; x < width; x++) {
            const nx = (x / Math.max(1, width - 1) - 0.5) * 2;
            const i = y * width + x;

            const centerSurroundLum = Math.abs(luminance[i] - lumBlur[i]);
            const colorOpp =
                0.5 *
                (Math.abs(rgOpponent[i] - rgBlur[i]) + Math.abs(byOpponent[i] - byBlur[i]));
            const edgeEnergy = edgeBlur[i];

            // Subtle upper-center packaging focal prior
            const prior = 0.78 + 0.22 * Math.exp(-(nx * nx * 0.9 + ny * ny * 0.75));
            const val = (0.44 * centerSurroundLum + 0.30 * colorOpp + 0.26 * edgeEnergy) * prior;

            rawSaliency[i] = val;
            saliencySum += val;
            if (val > maxSaliency) {
                maxSaliency = val;
            }
        }
    }

    const smoothed = boxBlurFloat(rawSaliency, width, height, Math.max(2, Math.round(width * 0.03)));
    let smoothMax = 0;
    for (let i = 0; i < pixelCount; i++) {
        if (smoothed[i] > smoothMax) {
            smoothMax = smoothed[i];
        }
    }

    const saliencyMap = new Float32Array(pixelCount);
    const normDivisor = smoothMax > 0.0001 ? smoothMax : 1;
    let highSalientPixels = 0;
    for (let i = 0; i < pixelCount; i++) {
        const normalized = clamp(smoothed[i] / normDivisor, 0, 1);
        // Curve slightly to emphasize genuine focal peaks while keeping background calm
        const boosted = Math.pow(normalized, 1.25);
        saliencyMap[i] = boosted;
        if (boosted > 0.52) {
            highSalientPixels++;
        }
    }

    const dynamicRangeScore = clamp(Math.round((p95Lum - p10Lum) * 100), 0, 100);
    const rmsScore = clamp(Math.round(rmsContrast * 285), 0, 100);
    const typographyClarityScore = clamp(Math.round(meanEdge * 720), 0, 100);
    const focalConcentration =
        pixelCount > 0 ? clamp(Math.round((highSalientPixels / pixelCount) * 320), 0, 100) : 0;
    const meanSaliencySignal = clamp(Math.round((saliencySum / Math.max(1, pixelCount)) * 450), 0, 100);
    const focalPopScore = clamp(
        Math.round(0.55 * focalConcentration + 0.45 * meanSaliencySignal),
        0,
        100,
    );

    const contrastScore = clamp(
        Math.round(
            0.35 * dynamicRangeScore +
                0.30 * rmsScore +
                0.20 * typographyClarityScore +
                0.15 * focalPopScore,
        ),
        0,
        100,
    );

    const { tierLabel, summary } = describeContrastScore(contrastScore);

    return {
        contrastScore,
        dynamicRangeScore,
        typographyClarityScore,
        focalPopScore,
        tierLabel,
        summary,
        saliencyMap,
        width,
        height,
    };
}

/**
 * Map saliency scalar [0..1] to an eye-tracking thermal RGBA tuple.
 *
 * @param {number} t
 * @returns {[number, number, number, number]}
 */
export function saliencyToThermalRgba(t) {
    const v = clamp(t, 0, 1);
    if (v < 0.14) {
        return [37, 99, 235, Math.round(v * 220)];
    }
    if (v < 0.38) {
        const k = (v - 0.14) / 0.24;
        return [
            Math.round(37 + (6 - 37) * k),
            Math.round(99 + (182 - 99) * k),
            Math.round(235 + (212 - 235) * k),
            Math.round(80 + k * 90),
        ];
    }
    if (v < 0.65) {
        const k = (v - 0.38) / 0.27;
        return [
            Math.round(6 + (250 - 6) * k),
            Math.round(182 + (204 - 182) * k),
            Math.round(212 + (21 - 212) * k),
            Math.round(170 + k * 45),
        ];
    }
    const k = (v - 0.65) / 0.35;
    return [
        Math.round(250 + (239 - 250) * k),
        Math.round(204 + (48 - 204) * k),
        Math.round(21 + (48 - 21) * k),
        Math.round(215 + k * 35),
    ];
}

/**
 * Analyze an HTMLImageElement or HTMLCanvasElement in browser memory and return
 * visual metrics plus an offscreen thermal heatmap canvas.
 *
 * @param {HTMLImageElement | HTMLCanvasElement} imageSource
 * @returns {{
 *   contrastScore: number,
 *   dynamicRangeScore: number,
 *   typographyClarityScore: number,
 *   focalPopScore: number,
 *   tierLabel: string,
 *   summary: string,
 *   heatmapCanvas: HTMLCanvasElement,
 *   heatmapDataUrl: string,
 *   sourceCanvas: HTMLCanvasElement
 * }}
 */
export function analyzeDesignImage(imageSource) {
    const analysisSize = 160;
    const analysisCanvas = document.createElement('canvas');
    analysisCanvas.width = analysisSize;
    analysisCanvas.height = analysisSize;
    const actx = analysisCanvas.getContext('2d', { willReadFrequently: true });
    actx.drawImage(imageSource, 0, 0, analysisSize, analysisSize);

    const imageData = actx.getImageData(0, 0, analysisSize, analysisSize);
    const metrics = computeSaliencyMetricsFromRgba(imageData.data, analysisSize, analysisSize);

    const heatmapCanvas = document.createElement('canvas');
    heatmapCanvas.width = analysisSize;
    heatmapCanvas.height = analysisSize;
    const hctx = heatmapCanvas.getContext('2d');
    const heatImg = hctx.createImageData(analysisSize, analysisSize);

    for (let i = 0; i < metrics.saliencyMap.length; i++) {
        const [r, g, b, a] = saliencyToThermalRgba(metrics.saliencyMap[i]);
        const idx = i * 4;
        heatImg.data[idx] = r;
        heatImg.data[idx + 1] = g;
        heatImg.data[idx + 2] = b;
        heatImg.data[idx + 3] = a;
    }
    hctx.putImageData(heatImg, 0, 0);

    // High-resolution display copy of the uploaded/preset artwork
    const srcW = imageSource.naturalWidth || imageSource.width || 900;
    const srcH = imageSource.naturalHeight || imageSource.height || 1120;
    const maxDim = 1024;
    const scale = Math.min(1, maxDim / Math.max(srcW, srcH));
    const outW = Math.max(1, Math.round(srcW * scale));
    const outH = Math.max(1, Math.round(srcH * scale));

    const sourceCanvas = document.createElement('canvas');
    sourceCanvas.width = outW;
    sourceCanvas.height = outH;
    const sctx = sourceCanvas.getContext('2d');
    sctx.drawImage(imageSource, 0, 0, outW, outH);

    return {
        contrastScore: metrics.contrastScore,
        dynamicRangeScore: metrics.dynamicRangeScore,
        typographyClarityScore: metrics.typographyClarityScore,
        focalPopScore: metrics.focalPopScore,
        tierLabel: metrics.tierLabel,
        summary: metrics.summary,
        heatmapCanvas,
        heatmapDataUrl: heatmapCanvas.toDataURL('image/png'),
        sourceCanvas,
    };
}
