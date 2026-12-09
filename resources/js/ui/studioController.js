import {
    AlertCircle,
    Box,
    CheckCircle2,
    Clock,
    Eye,
    EyeOff,
    Flame,
    Image as ImageIcon,
    Lock,
    Maximize2,
    Milk,
    Moon,
    Package,
    Palette,
    RefreshCw,
    ScanEye,
    ShieldCheck,
    ShoppingBag,
    SlidersHorizontal,
    Sparkles,
    Store,
    Sun,
    Timer,
    Trash2,
    Upload,
    createIcons,
} from 'lucide';
import {
    INVALID_FILE_ERROR,
    MISSING_IMAGE_ERROR,
    formatFileSize,
    validateImageFile,
} from '../core/fileValidator.js';
import {
    PACKAGING_SHAPE_LABELS,
    clearHistory,
    createThumbnailDataUrl,
    loadHistory,
    saveHistoryEntry,
} from '../core/historyStore.js';
import {
    generatePresetOne,
    generatePresetTwo,
    getCompetitorShelfProducts,
} from '../core/presetGenerator.js';
import { analyzeDesignImage } from '../core/saliencyAnalyzer.js';
import {
    MAX_PRODUCT_NAME_LENGTH,
    setSafeText,
    validateProductName,
} from '../core/sanitizer.js';
import { ThemeManager } from '../core/themeManager.js';
import { extractEdgeAccentHex, normalizeHexColor } from '../three/packagingMeshes.js';
import { PackagingStudioScene } from '../three/packagingScene.js';

const LIGHTING_LABELS = {
    studio: 'Studio',
    minimarket: 'Minimarket LED',
    boutique: 'Butik Hangat',
};

const BACKGROUND_LABELS = {
    product: 'Sesuai Produk',
    transparent: 'Transparan',
    'studio-grid': 'Grid Studio',
    'blue-gradient': 'Gradien Biru',
    'boutique-warm': 'Podium Hangat',
};

function hexToRgbTuple(hex) {
    const clean = normalizeHexColor(hex, '#2563eb').slice(1);
    return [
        parseInt(clean.slice(0, 2), 16),
        parseInt(clean.slice(2, 4), 16),
        parseInt(clean.slice(4, 6), 16),
    ];
}

const LUCIDE_ICON_MAP = {
    AlertCircle,
    Box,
    CheckCircle2,
    Clock,
    Eye,
    EyeOff,
    Flame,
    Image: ImageIcon,
    Lock,
    Maximize2,
    Milk,
    Moon,
    Package,
    Palette,
    RefreshCw,
    ScanEye,
    ShieldCheck,
    ShoppingBag,
    SlidersHorizontal,
    Sparkles,
    Store,
    Sun,
    Timer,
    Trash2,
    Upload,
};

function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === 'string') {
                resolve(reader.result);
            } else {
                reject(new Error('Gagal membaca data URL berkas.'));
            }
        };
        reader.onerror = () => reject(reader.error || new Error('Gagal membaca berkas gambar.'));
        reader.readAsDataURL(file);
    });
}

function loadImageElement(src) {
    return new Promise((resolve, reject) => {
        const img = new window.Image();
        img.onload = () => {
            if (img.naturalWidth > 0 && img.naturalHeight > 0) {
                resolve(img);
            } else {
                reject(new Error('Dimensi gambar tidak valid.'));
            }
        };
        img.onerror = () => reject(new Error('Gambar tidak dapat didekode.'));
        img.src = src;
    });
}

function imageToCanvas(img) {
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || img.width;
    canvas.height = img.naturalHeight || img.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);
    return canvas;
}

function formatHistoryTimestamp(isoString) {
    try {
        const date = new Date(isoString);
        return new Intl.DateTimeFormat('id-ID', {
            day: '2-digit',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
        }).format(date);
    } catch {
        return 'Baru saja';
    }
}

export class RuangProdukStudio {
    constructor() {
        this.els = {
            themeToggleBtn: document.getElementById('theme-toggle-btn'),
            form: document.getElementById('studio-render-form'),
            productNameInput: document.getElementById('product-name-input'),
            productNameCounter: document.getElementById('product-name-counter'),
            productNameError: document.getElementById('product-name-error'),
            productNameErrorText: document.getElementById('product-name-error-text'),
            preset1Btn: document.getElementById('preset-1-btn'),
            preset2Btn: document.getElementById('preset-2-btn'),
            fileDropzone: document.getElementById('file-dropzone'),
            fileInput: document.getElementById('design-file-input'),
            selectedSourceCard: document.getElementById('selected-source-card'),
            selectedSourceThumb: document.getElementById('selected-source-thumb'),
            selectedSourceName: document.getElementById('selected-source-name'),
            selectedSourceMeta: document.getElementById('selected-source-meta'),
            fileUploadError: document.getElementById('file-upload-error'),
            fileUploadErrorText: document.getElementById('file-upload-error-text'),
            baseColorAutoBtn: document.getElementById('base-color-auto-btn'),
            baseColorPicker: document.getElementById('base-color-picker'),
            baseColorHexLabel: document.getElementById('base-color-hex-label'),
            viewportStage: document.getElementById('viewport-stage'),
            viewportBgPill: document.getElementById('viewport-bg-pill'),
            threeViewport: document.getElementById('three-viewport'),
            webglFallbackBanner: document.getElementById('webgl-fallback-banner'),
            viewportProductTitle: document.getElementById('viewport-product-title'),
            viewportShapeBadge: document.getElementById('viewport-shape-badge'),
            viewportStatusSubtitle: document.getElementById('viewport-status-subtitle'),
            viewportLightingPill: document.getElementById('viewport-lighting-pill'),
            toggleAutorotateBtn: document.getElementById('toggle-autorotate-btn'),
            toggle3dHeatmapBtn: document.getElementById('toggle-3d-heatmap-btn'),
            resetCameraBtn: document.getElementById('reset-camera-btn'),
            contrastScoreValue: document.getElementById('contrast-score-value'),
            contrastTierBadge: document.getElementById('contrast-tier-badge'),
            contrastSummaryText: document.getElementById('contrast-summary-text'),
            metricDynamicRangeLabel: document.getElementById('metric-dynamic-range-label'),
            metricDynamicRangeBar: document.getElementById('metric-dynamic-range-bar'),
            metricTypographyLabel: document.getElementById('metric-typography-label'),
            metricTypographyBar: document.getElementById('metric-typography-bar'),
            metricFocalPopLabel: document.getElementById('metric-focal-pop-label'),
            metricFocalPopBar: document.getElementById('metric-focal-pop-bar'),
            heatmapToggleBtn: document.getElementById('heatmap-toggle-btn'),
            heatmapToggleText: document.getElementById('heatmap-toggle-text'),
            heatmapEmptyState: document.getElementById('heatmap-empty-state'),
            heatmapBaseImg: document.getElementById('heatmap-base-img'),
            heatmapOverlayImg: document.getElementById('heatmap-overlay-img'),
            heatmapOpacitySlider: document.getElementById('heatmap-opacity-slider'),
            heatmapOpacityValue: document.getElementById('heatmap-opacity-value'),
            competitorShelfGrid: document.getElementById('competitor-shelf-grid'),
            shelfBlurToggle: document.getElementById('shelf-blur-toggle'),
            shelfBlurLabel: document.getElementById('shelf-blur-label'),
            shelfPulseBtn: document.getElementById('shelf-pulse-btn'),
            shelfPulseLabel: document.getElementById('shelf-pulse-label'),
            shelfStatusNote: document.getElementById('shelf-status-note'),
            shelfStandoutBadge: document.getElementById('shelf-standout-badge'),
            historyCountBadge: document.getElementById('history-count-badge'),
            historyEmptyState: document.getElementById('history-empty-state'),
            historyList: document.getElementById('history-list'),
            resetDemoBtn: document.getElementById('reset-demo-btn'),
            historyFeedbackBanner: document.getElementById('history-feedback-banner'),
            historyFeedbackText: document.getElementById('history-feedback-text'),
        };

        this.state = {
            activeSource: null,
            pendingFileError: null,
            pendingFileValidation: Promise.resolve(),
            lastRendered: null,
            heatmapVisible: true,
            heatmapOpacity: 0.65,
            showHeatmapOn3D: false,
            baseColorMode: 'auto',
            baseColor: null,
            backgroundTemplate: 'product',
            shelfBlurActive: false,
            shelfPulseTimerId: null,
        };

        this.presetsCache = {};
        this.competitors = [];
        this.scene = null;
        this.themeManager = null;
    }

    init() {
        createIcons({ icons: LUCIDE_ICON_MAP });

        this.themeManager = new ThemeManager((theme) => {
            const isDark = theme === 'dark';
            if (this.els.themeToggleBtn) {
                this.els.themeToggleBtn.setAttribute('aria-pressed', String(isDark));
            }
            this.scene?.setTheme(isDark);
            this.applyViewportBackground();
        });

        if (this.els.themeToggleBtn) {
            this.els.themeToggleBtn.setAttribute('aria-pressed', String(this.themeManager.isDark()));
            this.els.themeToggleBtn.addEventListener('click', () => {
                this.themeManager.toggle();
            });
        }

        if (this.els.threeViewport) {
            this.scene = new PackagingStudioScene(this.els.threeViewport, {
                isDark: this.themeManager.isDark(),
            });
            if (!this.scene.webglSupported && this.els.webglFallbackBanner) {
                this.els.webglFallbackBanner.classList.remove('hidden');
                this.els.webglFallbackBanner.classList.add('flex');
            }
        }

        this.competitors = getCompetitorShelfProducts();
        this.bindEvents();
        this.applyViewportBackground();
        this.renderShelf(null);
        this.renderHistoryList(loadHistory());
        this.updateProductNameCounter();
    }

    bindEvents() {
        // Product name counter & error reset
        this.els.productNameInput?.addEventListener('input', () => {
            this.updateProductNameCounter();
            const raw = this.els.productNameInput.value;
            if (raw.trim().length > 0) {
                this.hideProductNameError();
            }
        });

        // Shape radio updates active rendered model immediately if already rendered
        document.querySelectorAll('input[name="packaging_shape"]').forEach((radio) => {
            radio.addEventListener('change', () => {
                if (this.state.lastRendered) {
                    const nextShape = this.getSelectedShape();
                    this.state.lastRendered.shape = nextShape;
                    this.applyRenderedVisuals(this.state.lastRendered);
                }
            });
        });

        // Preset demo buttons
        this.els.preset1Btn?.addEventListener('click', () => this.selectPreset('preset-1'));
        this.els.preset2Btn?.addEventListener('click', () => this.selectPreset('preset-2'));

        // File upload input & drag-and-drop
        this.els.fileInput?.addEventListener('change', (event) => {
            const file = event.target.files?.[0];
            if (file) {
                this.handleUploadedFile(file);
            }
        });

        this.els.fileDropzone?.addEventListener('dragover', (event) => {
            event.preventDefault();
            this.els.fileDropzone.classList.add('border-blue-600', 'bg-blue-100/70');
        });

        this.els.fileDropzone?.addEventListener('dragleave', () => {
            this.els.fileDropzone.classList.remove('border-blue-600', 'bg-blue-100/70');
        });

        this.els.fileDropzone?.addEventListener('drop', (event) => {
            event.preventDefault();
            this.els.fileDropzone.classList.remove('border-blue-600', 'bg-blue-100/70');
            const file = event.dataTransfer?.files?.[0];
            if (file) {
                this.handleUploadedFile(file);
            }
        });

        // Form submit ("Render 3D & Analisis Visual")
        this.els.form?.addEventListener('submit', (event) => {
            event.preventDefault();
            this.handleRenderSubmit();
        });

        // 3D viewport controls
        document.querySelectorAll('.lighting-mode-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                const mode = btn.dataset.lightingMode;
                if (!mode) {
                    return;
                }
                this.scene?.setLightingMode(mode);
                setSafeText(
                    this.els.viewportLightingPill,
                    `Pencahayaan: ${LIGHTING_LABELS[mode] || 'Studio'}`,
                );
                document.querySelectorAll('.lighting-mode-btn').forEach((other) => {
                    const active = other === btn;
                    other.setAttribute('aria-pressed', String(active));
                    other.classList.toggle('bg-blue-600', active);
                    other.classList.toggle('text-white', active);
                    other.classList.toggle('shadow-2xs', active);
                    other.classList.toggle('dark:bg-blue-500', active);
                    other.classList.toggle('text-slate-600', !active);
                    other.classList.toggle('dark:text-slate-300', !active);
                });
            });
        });

        this.els.toggleAutorotateBtn?.addEventListener('click', () => {
            const next = !(this.scene?.autoRotate ?? true);
            this.scene?.setAutoRotate(next);
            this.els.toggleAutorotateBtn.setAttribute('aria-pressed', String(next));
            this.els.toggleAutorotateBtn.classList.toggle('bg-blue-600', next);
            this.els.toggleAutorotateBtn.classList.toggle('text-white', next);
            this.els.toggleAutorotateBtn.classList.toggle('bg-white', !next);
            this.els.toggleAutorotateBtn.classList.toggle('text-blue-700', !next);
        });

        this.els.toggle3dHeatmapBtn?.addEventListener('click', () => {
            if (!this.state.lastRendered) {
                return;
            }
            this.state.showHeatmapOn3D = !this.state.showHeatmapOn3D;
            this.els.toggle3dHeatmapBtn.setAttribute('aria-pressed', String(this.state.showHeatmapOn3D));
            this.els.toggle3dHeatmapBtn.classList.toggle('border-amber-400', this.state.showHeatmapOn3D);
            this.els.toggle3dHeatmapBtn.classList.toggle('bg-amber-50', this.state.showHeatmapOn3D);
            this.els.toggle3dHeatmapBtn.classList.toggle('dark:bg-amber-950/60', this.state.showHeatmapOn3D);
            this.scene?.updateHeatmapProjection({
                showHeatmapOn3D: this.state.showHeatmapOn3D,
                heatmapOpacity: this.state.heatmapOpacity,
            });
        });

        this.els.resetCameraBtn?.addEventListener('click', () => {
            this.scene?.resetCamera();
        });

        // 2D Heatmap controls
        this.els.heatmapToggleBtn?.addEventListener('click', () => {
            this.state.heatmapVisible = !this.state.heatmapVisible;
            this.syncHeatmapOverlayStyle();
        });

        this.els.heatmapOpacitySlider?.addEventListener('input', (event) => {
            const pct = Number(event.target.value);
            this.state.heatmapOpacity = Math.min(1, Math.max(0, pct / 100));
            setSafeText(this.els.heatmapOpacityValue, `${Math.round(pct)}%`);
            this.syncHeatmapOverlayStyle();
            if (this.state.showHeatmapOn3D && this.state.lastRendered) {
                this.scene?.updateHeatmapProjection({
                    showHeatmapOn3D: true,
                    heatmapOpacity: this.state.heatmapOpacity,
                });
            }
        });

        // Shelf simulator blur & 3s glance test
        this.els.shelfBlurToggle?.addEventListener('click', () => {
            this.clearShelfPulseTimer();
            this.setShelfBlur(!this.state.shelfBlurActive);
        });

        this.els.shelfPulseBtn?.addEventListener('click', () => {
            this.startThreeSecondGlanceTest();
        });

        // Reset Data Demo
        this.els.resetDemoBtn?.addEventListener('click', () => {
            this.handleResetDemoData();
        });

        // Base color controls (Auto from image vs custom swatches/picker)
        this.els.baseColorAutoBtn?.addEventListener('click', () => {
            this.setBaseColorAuto();
        });

        document.querySelectorAll('.base-color-swatch').forEach((swatch) => {
            swatch.addEventListener('click', () => {
                const hex = swatch.dataset.baseColor;
                if (hex) {
                    this.setBaseColorCustom(hex);
                }
            });
        });

        this.els.baseColorPicker?.addEventListener('input', (event) => {
            this.setBaseColorCustom(event.target.value);
        });

        document.querySelectorAll('.bg-template-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                const tpl = btn.dataset.bgTemplate;
                if (tpl && BACKGROUND_LABELS[tpl]) {
                    this.state.backgroundTemplate = tpl;
                    this.applyViewportBackground();
                }
            });
        });
    }

    applyViewportBackground() {
        const stage = this.els.viewportStage;
        const tpl = this.state.backgroundTemplate || 'product';
        const isDark = this.themeManager?.isDark() ?? false;

        if (stage) {
            stage.classList.remove(
                'studio-viewport-grid',
                'viewport-bg-transparent',
                'viewport-bg-blue-gradient',
                'viewport-bg-boutique-warm',
            );
            stage.style.background = '';

            if (tpl === 'transparent') {
                stage.classList.add('viewport-bg-transparent');
            } else if (tpl === 'studio-grid') {
                stage.classList.add('studio-viewport-grid');
            } else if (tpl === 'blue-gradient') {
                stage.classList.add('viewport-bg-blue-gradient');
            } else if (tpl === 'boutique-warm') {
                stage.classList.add('viewport-bg-boutique-warm');
            } else {
                const [r, g, b] = hexToRgbTuple(this.state.baseColor || '#2563eb');
                stage.style.background = isDark
                    ? `radial-gradient(circle at 50% 38%, rgba(${r}, ${g}, ${b}, 0.38) 0%, rgba(${r}, ${g}, ${b}, 0.14) 52%, rgba(6, 13, 26, 0.96) 100%)`
                    : `radial-gradient(circle at 50% 38%, rgba(${r}, ${g}, ${b}, 0.24) 0%, rgba(${r}, ${g}, ${b}, 0.08) 52%, rgba(248, 250, 252, 0.96) 100%)`;
            }
        }

        this.scene?.setTransparentBackdrop(tpl === 'transparent');
        setSafeText(
            this.els.viewportBgPill,
            `Latar: ${BACKGROUND_LABELS[tpl] || 'Sesuai Produk'}`,
        );

        document.querySelectorAll('.bg-template-btn').forEach((btn) => {
            const active = btn.dataset.bgTemplate === tpl;
            btn.setAttribute('aria-pressed', String(active));
            btn.classList.toggle('border-blue-600', active);
            btn.classList.toggle('bg-blue-600', active);
            btn.classList.toggle('text-white', active);
            btn.classList.toggle('shadow-2xs', active);
            btn.classList.toggle('dark:border-sky-400', active);
            btn.classList.toggle('dark:bg-sky-500', active);
            btn.classList.toggle('dark:text-slate-950', active);

            btn.classList.toggle('border-blue-200', !active);
            btn.classList.toggle('bg-white', !active);
            btn.classList.toggle('text-slate-700', !active);
            btn.classList.toggle('dark:border-blue-900', !active);
            btn.classList.toggle('dark:bg-[#0d182e]', !active);
            btn.classList.toggle('dark:text-slate-200', !active);
        });
    }

    setBaseColorAuto() {
        this.state.baseColorMode = 'auto';
        const activeCanvas =
            this.state.activeSource?.canvas || this.state.lastRendered?.sourceCanvas || null;
        this.state.baseColor = activeCanvas ? extractEdgeAccentHex(activeCanvas) : null;
        this.syncBaseColorUi();
        this.scene?.setBaseColor(null);
        this.applyViewportBackground();
    }

    setBaseColorCustom(rawHex) {
        const hex = normalizeHexColor(rawHex);
        this.state.baseColorMode = 'custom';
        this.state.baseColor = hex;
        this.syncBaseColorUi();
        this.scene?.setBaseColor(hex);
        this.applyViewportBackground();
    }

    syncBaseColorFromSourceCanvas(canvas) {
        if (this.state.baseColorMode !== 'auto' || !canvas) {
            return;
        }
        this.state.baseColor = extractEdgeAccentHex(canvas);
        this.syncBaseColorUi();
        this.applyViewportBackground();
    }

    syncBaseColorUi() {
        const isAuto = this.state.baseColorMode === 'auto';
        const displayHex = this.state.baseColor || '#2563eb';

        if (this.els.baseColorPicker) {
            this.els.baseColorPicker.value = displayHex;
        }

        if (this.els.baseColorHexLabel) {
            setSafeText(
                this.els.baseColorHexLabel,
                isAuto
                    ? this.state.baseColor
                        ? `Auto (${displayHex.toUpperCase()})`
                        : 'Auto'
                    : displayHex.toUpperCase(),
            );
        }

        if (this.els.baseColorAutoBtn) {
            this.els.baseColorAutoBtn.setAttribute('aria-pressed', String(isAuto));
            this.els.baseColorAutoBtn.classList.toggle('bg-blue-600', isAuto);
            this.els.baseColorAutoBtn.classList.toggle('text-white', isAuto);
            this.els.baseColorAutoBtn.classList.toggle('border-blue-600', isAuto);
            this.els.baseColorAutoBtn.classList.toggle('dark:bg-sky-500', isAuto);
            this.els.baseColorAutoBtn.classList.toggle('dark:text-slate-950', isAuto);
            this.els.baseColorAutoBtn.classList.toggle('bg-white', !isAuto);
            this.els.baseColorAutoBtn.classList.toggle('text-slate-700', !isAuto);
            this.els.baseColorAutoBtn.classList.toggle('border-blue-200', !isAuto);
            this.els.baseColorAutoBtn.classList.toggle('dark:bg-[#0d182e]', !isAuto);
            this.els.baseColorAutoBtn.classList.toggle('dark:text-slate-200', !isAuto);
        }

        document.querySelectorAll('.base-color-swatch').forEach((swatch) => {
            const matches =
                !isAuto &&
                swatch.dataset.baseColor?.toLowerCase() === this.state.baseColor?.toLowerCase();
            swatch.classList.toggle('ring-2', matches);
            swatch.classList.toggle('ring-blue-600', matches);
            swatch.classList.toggle('ring-offset-2', matches);
            swatch.classList.toggle('dark:ring-sky-400', matches);
        });
    }

    getSelectedShape() {
        const checked = document.querySelector('input[name="packaging_shape"]:checked');
        const value = checked?.value;
        return PACKAGING_SHAPE_LABELS[value] ? value : 'box';
    }

    setSelectedShape(shape) {
        const target = document.querySelector(`input[name="packaging_shape"][value="${shape}"]`);
        if (target) {
            target.checked = true;
        }
    }

    updateProductNameCounter() {
        if (!this.els.productNameInput || !this.els.productNameCounter) {
            return;
        }
        const len = this.els.productNameInput.value.length;
        setSafeText(this.els.productNameCounter, `${len}/${MAX_PRODUCT_NAME_LENGTH}`);
    }

    showProductNameError(message) {
        if (this.els.productNameError && this.els.productNameErrorText) {
            setSafeText(this.els.productNameErrorText, message);
            this.els.productNameError.classList.remove('hidden');
            this.els.productNameError.classList.add('flex');
        }
        this.els.productNameInput?.setAttribute('aria-invalid', 'true');
        this.els.productNameInput?.classList.add('border-red-500');
    }

    hideProductNameError() {
        if (this.els.productNameError) {
            this.els.productNameError.classList.add('hidden');
            this.els.productNameError.classList.remove('flex');
        }
        this.els.productNameInput?.removeAttribute('aria-invalid');
        this.els.productNameInput?.classList.remove('border-red-500');
    }

    showFileUploadError(message) {
        if (this.els.fileUploadError && this.els.fileUploadErrorText) {
            setSafeText(this.els.fileUploadErrorText, message);
            this.els.fileUploadError.classList.remove('hidden');
            this.els.fileUploadError.classList.add('flex');
        }
    }

    hideFileUploadError() {
        if (this.els.fileUploadError) {
            this.els.fileUploadError.classList.add('hidden');
            this.els.fileUploadError.classList.remove('flex');
        }
    }

    showSelectedSourceCard({ name, meta, dataUrl }) {
        if (!this.els.selectedSourceCard) {
            return;
        }
        this.els.selectedSourceThumb.src = dataUrl;
        setSafeText(this.els.selectedSourceName, name);
        setSafeText(this.els.selectedSourceMeta, meta);
        this.els.selectedSourceCard.classList.remove('hidden');
        this.els.selectedSourceCard.classList.add('flex');
    }

    hideSelectedSourceCard() {
        if (!this.els.selectedSourceCard) {
            return;
        }
        this.els.selectedSourceCard.classList.add('hidden');
        this.els.selectedSourceCard.classList.remove('flex');
        this.els.selectedSourceThumb.removeAttribute('src');
    }

    highlightPresetButton(presetId) {
        const buttons = [
            { id: 'preset-1', el: this.els.preset1Btn },
            { id: 'preset-2', el: this.els.preset2Btn },
        ];
        for (const item of buttons) {
            if (!item.el) {
                continue;
            }
            const active = item.id === presetId;
            item.el.classList.toggle('ring-2', active);
            item.el.classList.toggle('ring-blue-600', active);
            item.el.classList.toggle('border-blue-600', active);
            item.el.classList.toggle('dark:ring-sky-400', active);
        }
    }

    selectPreset(presetId) {
        if (!this.presetsCache[presetId]) {
            this.presetsCache[presetId] =
                presetId === 'preset-1' ? generatePresetOne() : generatePresetTwo();
        }
        const preset = this.presetsCache[presetId];

        this.state.pendingFileError = null;
        this.state.pendingFileValidation = Promise.resolve();
        this.state.activeSource = {
            type: preset.id,
            label: preset.label,
            dataUrl: preset.dataUrl,
            canvas: preset.canvas,
            metaText: 'Desain Preset UMKM (PNG 900x1120)',
        };

        if (this.els.fileInput) {
            this.els.fileInput.value = '';
        }

        this.hideFileUploadError();
        this.highlightPresetButton(presetId);
        this.syncBaseColorFromSourceCanvas(preset.canvas);
        this.showSelectedSourceCard({
            name: `${preset.label} (${preset.suggestedName})`,
            meta: this.state.activeSource.metaText,
            dataUrl: preset.dataUrl,
        });
    }

    handleUploadedFile(file) {
        this.highlightPresetButton(null);
        this.state.activeSource = null;

        const runValidation = async () => {
            const check = await validateImageFile(file);
            if (!check.valid) {
                this.state.pendingFileError = check.error;
                this.hideSelectedSourceCard();
                this.showFileUploadError(check.error);
                return;
            }

            try {
                const dataUrl = await readFileAsDataUrl(file);
                const img = await loadImageElement(dataUrl);
                const canvas = imageToCanvas(img);

                this.state.pendingFileError = null;
                this.state.activeSource = {
                    type: 'upload',
                    label: file.name,
                    dataUrl,
                    canvas,
                    metaText: `${check.detectedMime.replace('image/', '').toUpperCase()} • ${formatFileSize(file.size)} • ${img.naturalWidth}x${img.naturalHeight}px`,
                };
                this.hideFileUploadError();
                this.syncBaseColorFromSourceCanvas(canvas);
                this.showSelectedSourceCard({
                    name: file.name,
                    meta: this.state.activeSource.metaText,
                    dataUrl,
                });
            } catch {
                this.state.pendingFileError = INVALID_FILE_ERROR;
                this.state.activeSource = null;
                this.hideSelectedSourceCard();
                this.showFileUploadError(INVALID_FILE_ERROR);
            }
        };

        this.state.pendingFileValidation = runValidation();
    }

    async handleRenderSubmit() {
        await this.state.pendingFileValidation;

        const nameValidation = validateProductName(this.els.productNameInput?.value ?? '');
        if (!nameValidation.valid) {
            this.showProductNameError(nameValidation.error);
            this.els.productNameInput?.focus();
            return;
        }
        this.hideProductNameError();

        if (this.state.pendingFileError) {
            this.showFileUploadError(this.state.pendingFileError);
            return;
        }

        if (!this.state.activeSource) {
            this.showFileUploadError(MISSING_IMAGE_ERROR);
            return;
        }
        this.hideFileUploadError();

        const shape = this.getSelectedShape();
        const analysis = analyzeDesignImage(this.state.activeSource.canvas);

        const renderedPayload = {
            productName: nameValidation.sanitized,
            shape,
            sourceType: this.state.activeSource.type,
            sourceDataUrl: this.state.activeSource.dataUrl,
            sourceCanvas: analysis.sourceCanvas,
            analysis,
        };

        this.state.lastRendered = renderedPayload;
        this.applyRenderedVisuals(renderedPayload);

        const thumbnailDataUrl = createThumbnailDataUrl(analysis.sourceCanvas);
        const updatedHistory = saveHistoryEntry({
            productName: renderedPayload.productName,
            shape: renderedPayload.shape,
            contrastScore: analysis.contrastScore,
            sourceType: renderedPayload.sourceType,
            baseColorMode: this.state.baseColorMode,
            baseColor: this.state.baseColor,
            thumbnailDataUrl,
            timestamp: new Date().toISOString(),
        });
        this.renderHistoryList(updatedHistory);
        this.hideHistoryFeedback();
    }

    applyRenderedVisuals(rendered) {
        const { productName, shape, sourceDataUrl, sourceCanvas, analysis } = rendered;

        // 1. Update 3D Scene
        this.scene?.renderPackaging({
            shape,
            sourceCanvas,
            heatmapCanvas: analysis.heatmapCanvas,
            showHeatmapOn3D: this.state.showHeatmapOn3D,
            heatmapOpacity: this.state.heatmapOpacity,
            baseColor: this.state.baseColorMode === 'custom' ? this.state.baseColor : null,
        });

        setSafeText(this.els.viewportProductTitle, productName);
        setSafeText(this.els.viewportShapeBadge, PACKAGING_SHAPE_LABELS[shape] || 'Kotak Kemasan');
        setSafeText(
            this.els.viewportStatusSubtitle,
            'Model 3D aktif — seret untuk rotasi 360 derajat atau gulir untuk zoom',
        );

        if (this.els.toggle3dHeatmapBtn) {
            this.els.toggle3dHeatmapBtn.disabled = false;
        }

        // 2. Update Contrast Score & Sub-metrics
        setSafeText(this.els.contrastScoreValue, String(analysis.contrastScore));
        setSafeText(this.els.contrastTierBadge, analysis.tierLabel);
        setSafeText(this.els.contrastSummaryText, analysis.summary);

        if (this.els.contrastTierBadge) {
            this.els.contrastTierBadge.className =
                analysis.contrastScore >= 75
                    ? 'rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                    : analysis.contrastScore >= 50
                      ? 'rounded-full bg-blue-100 px-2.5 py-1 text-[11px] font-bold text-blue-800 dark:bg-blue-950 dark:text-sky-300'
                      : 'rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-300';
        }

        this.updateMetricBar(
            this.els.metricDynamicRangeLabel,
            this.els.metricDynamicRangeBar,
            analysis.dynamicRangeScore,
        );
        this.updateMetricBar(
            this.els.metricTypographyLabel,
            this.els.metricTypographyBar,
            analysis.typographyClarityScore,
        );
        this.updateMetricBar(
            this.els.metricFocalPopLabel,
            this.els.metricFocalPopBar,
            analysis.focalPopScore,
        );

        // 3. Update 2D + Heatmap Overlay Stage
        if (this.els.heatmapEmptyState) {
            this.els.heatmapEmptyState.classList.add('hidden');
        }
        if (this.els.heatmapBaseImg) {
            this.els.heatmapBaseImg.src = sourceDataUrl;
            this.els.heatmapBaseImg.classList.remove('hidden');
        }
        if (this.els.heatmapOverlayImg) {
            this.els.heatmapOverlayImg.src = analysis.heatmapDataUrl;
            this.els.heatmapOverlayImg.classList.remove('hidden');
        }
        this.syncHeatmapOverlayStyle();

        // 4. Update Shelf Simulator with User Product in Center Spotlight
        this.renderShelf({
            productName,
            shape,
            dataUrl: sourceDataUrl,
            contrastScore: analysis.contrastScore,
        });
    }

    updateMetricBar(labelEl, barEl, value) {
        const clamped = Math.min(100, Math.max(0, Math.round(value)));
        setSafeText(labelEl, `${clamped}%`);
        if (barEl) {
            barEl.style.width = `${clamped}%`;
        }
    }

    syncHeatmapOverlayStyle() {
        const visible = this.state.heatmapVisible;
        if (this.els.heatmapOverlayImg && this.state.lastRendered) {
            this.els.heatmapOverlayImg.classList.toggle('hidden', !visible);
            this.els.heatmapOverlayImg.style.opacity = String(this.state.heatmapOpacity);
        }
        if (this.els.heatmapToggleBtn) {
            this.els.heatmapToggleBtn.setAttribute('aria-pressed', String(visible));
        }
        setSafeText(
            this.els.heatmapToggleText,
            visible ? 'Overlay Heatmap Aktif' : 'Overlay Heatmap Nonaktif',
        );
    }

    setShelfBlur(active) {
        this.state.shelfBlurActive = Boolean(active);
        this.els.competitorShelfGrid?.classList.toggle('shelf-blur-active', this.state.shelfBlurActive);
        this.els.shelfBlurToggle?.setAttribute('aria-pressed', String(this.state.shelfBlurActive));
        setSafeText(
            this.els.shelfBlurLabel,
            this.state.shelfBlurActive ? 'Nonaktifkan Blur Pandangan' : 'Aktifkan Blur Pandangan',
        );
    }

    clearShelfPulseTimer() {
        if (this.state.shelfPulseTimerId) {
            window.clearInterval(this.state.shelfPulseTimerId);
            this.state.shelfPulseTimerId = null;
        }
        setSafeText(this.els.shelfPulseLabel, 'Uji Kilas 3 Detik');
    }

    startThreeSecondGlanceTest() {
        this.clearShelfPulseTimer();
        this.setShelfBlur(false);
        let remaining = 3;
        setSafeText(this.els.shelfPulseLabel, `Fokus ${remaining}d...`);

        this.state.shelfPulseTimerId = window.setInterval(() => {
            remaining -= 1;
            if (remaining > 0) {
                setSafeText(this.els.shelfPulseLabel, `Fokus ${remaining}d...`);
                return;
            }
            this.clearShelfPulseTimer();
            this.setShelfBlur(true);
        }, 1000);
    }

    /**
     * Render 5 dummy competitors + center user spotlight slot using safe DOM APIs (no innerHTML).
     *
     * @param {{ productName: string, shape: string, dataUrl: string, contrastScore: number } | null} userProduct
     */
    renderShelf(userProduct) {
        const grid = this.els.competitorShelfGrid;
        if (!grid) {
            return;
        }

        const fragment = document.createDocumentFragment();
        const leftCompetitors = this.competitors.slice(0, 2);
        const rightCompetitors = this.competitors.slice(2, 5);

        const buildCompetitorCard = (comp) => {
            const card = document.createElement('div');
            card.className =
                'flex flex-col items-center rounded-xl border border-slate-200/80 bg-white/90 p-2.5 shadow-xs dark:border-slate-800 dark:bg-[#0d182e]/90';

            const img = document.createElement('img');
            img.src = comp.dataUrl;
            img.alt = comp.name;
            img.className = 'h-28 w-22 rounded-lg object-cover shadow-sm sm:h-32 sm:w-24';

            const title = document.createElement('p');
            title.className = 'mt-2 w-full truncate text-center text-[11px] font-bold text-slate-800 dark:text-slate-200';
            title.textContent = comp.name;

            const price = document.createElement('span');
            price.className =
                'mt-1 inline-block rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300';
            price.textContent = comp.price;

            card.append(img, title, price);
            return card;
        };

        const buildUserSpotlightCard = () => {
            const card = document.createElement('div');
            card.id = 'shelf-user-slot';
            card.className =
                'relative flex flex-col items-center rounded-xl border-2 border-blue-600 bg-gradient-to-b from-blue-50 to-white p-2.5 shadow-md shadow-blue-600/15 dark:border-sky-400 dark:from-blue-950/80 dark:to-[#0d182e]';

            const badge = document.createElement('span');
            badge.className =
                'mb-1.5 inline-flex items-center rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-extrabold tracking-wide text-white dark:bg-sky-400 dark:text-slate-950';
            badge.textContent = 'PRODUK ANDA';

            if (userProduct) {
                const frame = document.createElement('div');
                const shapeClass =
                    userProduct.shape === 'bottle'
                        ? 'rounded-t-2xl rounded-b-lg w-20 sm:w-22'
                        : userProduct.shape === 'pouch'
                          ? 'rounded-t-md rounded-b-xl w-22 sm:w-24'
                          : 'rounded-md w-22 sm:w-24';
                frame.className = `overflow-hidden border border-blue-300 shadow-md dark:border-sky-500 ${shapeClass}`;

                const img = document.createElement('img');
                img.src = userProduct.dataUrl;
                img.alt = userProduct.productName;
                img.className = 'h-30 w-full object-cover sm:h-34';
                frame.appendChild(img);

                const title = document.createElement('p');
                title.className = 'mt-2 w-full truncate text-center text-[11px] font-extrabold text-blue-900 dark:text-white';
                title.textContent = userProduct.productName;

                const meta = document.createElement('span');
                meta.className =
                    'mt-1 inline-block rounded-md bg-blue-600/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-sky-400/15 dark:text-sky-300';
                meta.textContent = `${PACKAGING_SHAPE_LABELS[userProduct.shape]} • ${userProduct.contrastScore}/100`;

                card.append(badge, frame, title, meta);
            } else {
                const placeholder = document.createElement('div');
                placeholder.className =
                    'flex h-30 w-22 flex-col items-center justify-center rounded-lg border-2 border-dashed border-blue-300 bg-blue-50/70 p-2 text-center sm:h-34 sm:w-24 dark:border-blue-700 dark:bg-blue-950/40';
                const label = document.createElement('span');
                label.className = 'text-[10px] font-semibold text-blue-700 dark:text-sky-300';
                label.textContent = 'Menunggu Desain Anda';
                placeholder.appendChild(label);

                const title = document.createElement('p');
                title.className = 'mt-2 w-full truncate text-center text-[11px] font-bold text-slate-600 dark:text-slate-300';
                title.textContent = 'Slot Etalase Utama';

                const meta = document.createElement('span');
                meta.className =
                    'mt-1 inline-block rounded-md bg-blue-100 px-2 py-0.5 text-[10px] font-semibold text-blue-700 dark:bg-blue-950 dark:text-sky-300';
                meta.textContent = 'Eye-Level';

                card.append(badge, placeholder, title, meta);
            }

            return card;
        };

        leftCompetitors.forEach((c) => fragment.appendChild(buildCompetitorCard(c)));
        fragment.appendChild(buildUserSpotlightCard());
        rightCompetitors.forEach((c) => fragment.appendChild(buildCompetitorCard(c)));

        grid.replaceChildren(fragment);

        if (userProduct) {
            const standoutText =
                userProduct.contrastScore >= 75
                    ? 'Menonjol di Rak'
                    : userProduct.contrastScore >= 50
                      ? 'Kompetitif di Rak'
                      : 'Perlu Penguatan Kontras';
            setSafeText(this.els.shelfStandoutBadge, `Status Rak: ${standoutText}`);
        } else {
            setSafeText(this.els.shelfStandoutBadge, 'Status Rak: Placeholder');
        }
    }

    /**
     * Render saved local history list safely using DOM node creation + textContent.
     *
     * @param {Array} entries
     */
    renderHistoryList(entries) {
        setSafeText(this.els.historyCountBadge, String(entries.length));

        if (!this.els.historyList || !this.els.historyEmptyState) {
            return;
        }

        if (entries.length === 0) {
            this.els.historyEmptyState.classList.remove('hidden');
            this.els.historyList.classList.add('hidden');
            this.els.historyList.replaceChildren();
            return;
        }

        this.els.historyEmptyState.classList.add('hidden');
        this.els.historyList.classList.remove('hidden');

        const fragment = document.createDocumentFragment();

        for (const item of entries) {
            const button = document.createElement('button');
            button.type = 'button';
            button.className =
                'flex w-full cursor-pointer items-center gap-3 rounded-xl border border-blue-200/90 bg-blue-50/40 p-3 text-left transition hover:border-blue-500 hover:bg-blue-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-blue-900/70 dark:bg-[#091224] dark:hover:border-sky-400 dark:hover:bg-blue-950/60';

            if (item.thumbnailDataUrl) {
                const thumb = document.createElement('img');
                thumb.src = item.thumbnailDataUrl;
                thumb.alt = item.productName;
                thumb.className =
                    'h-12 w-10 shrink-0 rounded-lg border border-blue-200 object-cover dark:border-blue-800';
                button.appendChild(thumb);
            } else {
                const fallbackBox = document.createElement('div');
                fallbackBox.className =
                    'flex h-12 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-[11px] font-bold text-blue-700 dark:bg-blue-950 dark:text-sky-300';
                fallbackBox.textContent = '3D';
                button.appendChild(fallbackBox);
            }

            const body = document.createElement('div');
            body.className = 'min-w-0 flex-1';

            const nameEl = document.createElement('p');
            nameEl.className = 'truncate text-xs font-bold text-slate-900 dark:text-white';
            nameEl.textContent = item.productName;

            const metaRow = document.createElement('div');
            metaRow.className = 'mt-1 flex flex-wrap items-center gap-1.5';

            const shapeBadge = document.createElement('span');
            shapeBadge.className =
                'rounded-md bg-blue-100 px-1.5 py-0.5 text-[10px] font-semibold text-blue-800 dark:bg-blue-950 dark:text-sky-300';
            shapeBadge.textContent = item.shapeLabel;

            const scoreBadge = document.createElement('span');
            scoreBadge.className =
                'rounded-md bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-bold text-slate-800 dark:bg-slate-800 dark:text-slate-200';
            scoreBadge.textContent = `Skor ${item.contrastScore}`;

            const timeEl = document.createElement('span');
            timeEl.className = 'text-[10px] text-slate-500 dark:text-slate-400';
            timeEl.textContent = formatHistoryTimestamp(item.timestamp);

            metaRow.append(shapeBadge, scoreBadge, timeEl);
            body.append(nameEl, metaRow);
            button.appendChild(body);

            button.addEventListener('click', () => this.restoreHistoryEntry(item));
            fragment.appendChild(button);
        }

        this.els.historyList.replaceChildren(fragment);
    }

    async restoreHistoryEntry(entry) {
        if (!entry) {
            return;
        }

        if (this.els.productNameInput) {
            this.els.productNameInput.value = entry.productName;
            this.updateProductNameCounter();
            this.hideProductNameError();
        }
        this.setSelectedShape(entry.shape);
        this.hideFileUploadError();

        let sourceCanvas = null;
        let dataUrl = entry.thumbnailDataUrl;

        if (dataUrl) {
            try {
                const img = await loadImageElement(dataUrl);
                sourceCanvas = imageToCanvas(img);
            } catch {
                dataUrl = null;
            }
        }

        if (!sourceCanvas) {
            const fallbackPreset =
                entry.sourceType === 'preset-2' ? generatePresetTwo() : generatePresetOne();
            sourceCanvas = fallbackPreset.canvas;
            dataUrl = fallbackPreset.dataUrl;
        }

        this.state.pendingFileError = null;
        this.state.activeSource = {
            type: entry.sourceType || 'history',
            label: entry.productName,
            dataUrl,
            canvas: sourceCanvas,
            metaText: `Dimuat dari riwayat (${entry.shapeLabel})`,
        };

        this.showSelectedSourceCard({
            name: entry.productName,
            meta: this.state.activeSource.metaText,
            dataUrl,
        });

        if (entry.baseColorMode === 'custom' && entry.baseColor) {
            this.state.baseColorMode = 'custom';
            this.state.baseColor = entry.baseColor;
            this.syncBaseColorUi();
        } else {
            this.state.baseColorMode = 'auto';
            this.syncBaseColorFromSourceCanvas(sourceCanvas);
        }

        const analysis = analyzeDesignImage(sourceCanvas);
        const restored = {
            productName: entry.productName,
            shape: entry.shape,
            sourceType: entry.sourceType,
            sourceDataUrl: dataUrl,
            sourceCanvas: analysis.sourceCanvas,
            analysis,
        };
        this.state.lastRendered = restored;
        this.applyRenderedVisuals(restored);
        this.showHistoryFeedback(`Simulasi "${entry.productName}" berhasil dimuat ulang ke kanvas 3D.`);
    }

    showHistoryFeedback(message) {
        if (this.els.historyFeedbackBanner && this.els.historyFeedbackText) {
            setSafeText(this.els.historyFeedbackText, message);
            this.els.historyFeedbackBanner.classList.remove('hidden');
            this.els.historyFeedbackBanner.classList.add('flex');
        }
    }

    hideHistoryFeedback() {
        if (this.els.historyFeedbackBanner) {
            this.els.historyFeedbackBanner.classList.add('hidden');
            this.els.historyFeedbackBanner.classList.remove('flex');
        }
    }

    handleResetDemoData() {
        clearHistory();
        this.clearShelfPulseTimer();
        this.setShelfBlur(false);
        this.renderHistoryList([]);

        this.state.activeSource = null;
        this.state.pendingFileError = null;
        this.state.lastRendered = null;
        this.state.showHeatmapOn3D = false;
        this.state.baseColorMode = 'auto';
        this.state.baseColor = null;
        this.syncBaseColorUi();
        this.scene?.setBaseColor(null);

        if (this.els.productNameInput) {
            this.els.productNameInput.value = '';
            this.updateProductNameCounter();
        }
        if (this.els.fileInput) {
            this.els.fileInput.value = '';
        }

        this.setSelectedShape('box');
        this.highlightPresetButton(null);
        this.hideProductNameError();
        this.hideFileUploadError();
        this.hideSelectedSourceCard();

        this.scene?.showPlaceholder();
        setSafeText(this.els.viewportProductTitle, 'Pratinjau Placeholder 3D');
        setSafeText(this.els.viewportShapeBadge, 'Mode Placeholder');
        setSafeText(
            this.els.viewportStatusSubtitle,
            'Seret model 3D untuk memutar 360 derajat atau gulir untuk memperbesar',
        );

        if (this.els.toggle3dHeatmapBtn) {
            this.els.toggle3dHeatmapBtn.disabled = true;
            this.els.toggle3dHeatmapBtn.setAttribute('aria-pressed', 'false');
        }

        setSafeText(this.els.contrastScoreValue, '--');
        setSafeText(this.els.contrastTierBadge, 'Menunggu Render');
        setSafeText(
            this.els.contrastSummaryText,
            'Jalankan "Render 3D & Analisis Visual" untuk menghitung skor kontras desain Anda.',
        );
        this.updateMetricBar(this.els.metricDynamicRangeLabel, this.els.metricDynamicRangeBar, 0);
        this.updateMetricBar(this.els.metricTypographyLabel, this.els.metricTypographyBar, 0);
        this.updateMetricBar(this.els.metricFocalPopLabel, this.els.metricFocalPopBar, 0);

        if (this.els.heatmapEmptyState) {
            this.els.heatmapEmptyState.classList.remove('hidden');
        }
        if (this.els.heatmapBaseImg) {
            this.els.heatmapBaseImg.classList.add('hidden');
            this.els.heatmapBaseImg.removeAttribute('src');
        }
        if (this.els.heatmapOverlayImg) {
            this.els.heatmapOverlayImg.classList.add('hidden');
            this.els.heatmapOverlayImg.removeAttribute('src');
        }

        this.renderShelf(null);
        this.showHistoryFeedback('Data demo dan riwayat lokal berhasil dibersihkan.');
    }
}
