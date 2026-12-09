import {
    AlertCircle,
    Archive,
    Box,
    CheckCircle2,
    Clock,
    CupSoda,
    Download,
    EyeOff,
    Home,
    Image as ImageIcon,
    ImageDown,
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
    SprayCan,
    Store,
    Sun,
    Timer,
    Trash2,
    Upload,
    createIcons,
} from 'lucide';
import {
    IMAGE_DIMENSION_ERROR,
    INVALID_FILE_ERROR,
    MAX_IMAGE_DIMENSION,
    MAX_IMAGE_PIXELS,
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
    buildSafeExportFilename,
    compositeExportCanvas,
    downloadCanvasAsImage,
} from '../core/imageExporter.js';
import {
    generatePresetOne,
    generatePresetTwo,
    getCompetitorShelfProducts,
} from '../core/presetGenerator.js';
import {
    MAX_PRODUCT_NAME_LENGTH,
    setSafeText,
    validateProductName,
} from '../core/sanitizer.js';
import { ThemeManager } from '../core/themeManager.js';
import {
    derivePartColorsFromHex,
    extractEdgeAccentHex,
    normalizeHexColor,
} from '../three/packagingMeshes.js';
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

const LUCIDE_ICON_MAP = {
    AlertCircle,
    Archive,
    Box,
    CheckCircle2,
    Clock,
    CupSoda,
    Download,
    EyeOff,
    Home,
    Image: ImageIcon,
    ImageDown,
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
    SprayCan,
    Store,
    Sun,
    Timer,
    Trash2,
    Upload,
};

function hexToRgbTuple(hex) {
    const clean = normalizeHexColor(hex, '#2563eb').slice(1);
    return [
        parseInt(clean.slice(0, 2), 16),
        parseInt(clean.slice(2, 4), 16),
        parseInt(clean.slice(4, 6), 16),
    ];
}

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

function imageToCanvas(img, maxDim = 1536) {
    const srcW = img.naturalWidth || img.width;
    const srcH = img.naturalHeight || img.height;
    const scale = Math.min(1, maxDim / Math.max(1, srcW, srcH));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(srcW * scale));
    canvas.height = Math.max(1, Math.round(srcH * scale));
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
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
            viewportStage: document.getElementById('viewport-stage'),
            viewportBgPill: document.getElementById('viewport-bg-pill'),
            threeViewport: document.getElementById('three-viewport'),
            webglFallbackBanner: document.getElementById('webgl-fallback-banner'),
            viewportProductTitle: document.getElementById('viewport-product-title'),
            viewportShapeBadge: document.getElementById('viewport-shape-badge'),
            viewportPreviewBadge: document.getElementById('viewport-preview-badge'),
            viewportStatusSubtitle: document.getElementById('viewport-status-subtitle'),
            previewModeLiveBtn: document.getElementById('preview-mode-live-btn'),
            previewModeOfficialBtn: document.getElementById('preview-mode-official-btn'),
            viewportLightingPill: document.getElementById('viewport-lighting-pill'),
            toggleAutorotateBtn: document.getElementById('toggle-autorotate-btn'),
            resetCameraBtn: document.getElementById('reset-camera-btn'),
            downloadPngBtn: document.getElementById('download-png-btn'),
            downloadJpgBtn: document.getElementById('download-jpg-btn'),
            detailAutoColorsBtn: document.getElementById('detail-auto-colors-btn'),
            partBodyColor: document.getElementById('part-body-color'),
            partBodyColorHex: document.getElementById('part-body-color-hex'),
            partTopColor: document.getElementById('part-top-color'),
            partTopColorHex: document.getElementById('part-top-color-hex'),
            partSideColor: document.getElementById('part-side-color'),
            partSideColorHex: document.getElementById('part-side-color-hex'),
            partBottomColor: document.getElementById('part-bottom-color'),
            partBottomColorHex: document.getElementById('part-bottom-color-hex'),
            competitorShelfGrid: document.getElementById('competitor-shelf-grid'),
            shelfBlurToggle: document.getElementById('shelf-blur-toggle'),
            shelfBlurLabel: document.getElementById('shelf-blur-label'),
            shelfPulseBtn: document.getElementById('shelf-pulse-btn'),
            shelfPulseLabel: document.getElementById('shelf-pulse-label'),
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
            uploadSequenceId: 0,
            lastRendered: null,
            officialRendered: null,
            previewMode: 'live',
            baseColorMode: 'auto',
            partColors: derivePartColorsFromHex('#2563eb'),
            finish: 'satin',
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
        this.syncCustomizationUi();
        this.applyViewportBackground();
        this.renderShelf(null);
        const initialHistory = loadHistory();
        this.renderHistoryList(initialHistory);
        this.syncPreviewModeUi();
        this.updateProductNameCounter();
    }

    bindEvents() {
        this.els.productNameInput?.addEventListener('input', () => {
            this.updateProductNameCounter();
            if (this.els.productNameInput.value.trim().length > 0) {
                this.hideProductNameError();
            }
            if (this.state.previewMode === 'live' && this.state.activeSource) {
                this.renderLiveDraftPreview();
            }
        });

        document.querySelectorAll('input[name="packaging_shape"]').forEach((radio) => {
            radio.addEventListener('change', () => {
                if (this.state.previewMode === 'live' && this.state.activeSource) {
                    this.renderLiveDraftPreview();
                } else if (this.state.lastRendered) {
                    this.state.lastRendered.shape = this.getSelectedShape();
                    this.applyRenderedVisuals(this.state.lastRendered, this.state.previewMode);
                }
            });
        });

        this.els.previewModeLiveBtn?.addEventListener('click', () => {
            this.state.previewMode = 'live';
            if (this.state.activeSource) {
                this.renderLiveDraftPreview();
            } else {
                this.scene?.showPlaceholder();
                setSafeText(this.els.viewportProductTitle, 'Pratinjau Placeholder 3D');
                setSafeText(this.els.viewportShapeBadge, 'Mode Placeholder');
                this.renderShelf(null);
                this.syncPreviewModeUi();
            }
        });

        this.els.previewModeOfficialBtn?.addEventListener('click', () => {
            if (this.state.officialRendered) {
                this.state.previewMode = 'official';
                this.state.lastRendered = this.state.officialRendered;
                this.applyRenderedVisuals(this.state.officialRendered, 'official');
                return;
            }
            const latest = loadHistory()[0];
            if (latest) {
                this.restoreHistoryEntry(latest);
            }
        });

        this.els.preset1Btn?.addEventListener('click', () => this.selectPreset('preset-1'));
        this.els.preset2Btn?.addEventListener('click', () => this.selectPreset('preset-2'));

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

        this.els.form?.addEventListener('submit', (event) => {
            event.preventDefault();
            this.handleRenderSubmit();
        });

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

        document.querySelectorAll('.bg-template-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                const tpl = btn.dataset.bgTemplate;
                if (tpl && BACKGROUND_LABELS[tpl]) {
                    this.state.backgroundTemplate = tpl;
                    this.applyViewportBackground();
                }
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

        this.els.resetCameraBtn?.addEventListener('click', () => {
            this.scene?.resetCamera();
        });

        this.els.downloadPngBtn?.addEventListener('click', () => {
            this.downloadPackagingSnapshot('png');
        });

        this.els.downloadJpgBtn?.addEventListener('click', () => {
            this.downloadPackagingSnapshot('jpg');
        });

        // Detailed product part coloring & finish controls
        this.els.detailAutoColorsBtn?.addEventListener('click', () => {
            this.setPartColorsAuto();
        });

        const partBindings = [
            { el: this.els.partBodyColor, key: 'bodyColor' },
            { el: this.els.partTopColor, key: 'topColor' },
            { el: this.els.partSideColor, key: 'sideColor' },
            { el: this.els.partBottomColor, key: 'bottomColor' },
        ];
        for (const { el, key } of partBindings) {
            el?.addEventListener('input', (event) => {
                this.state.baseColorMode = 'custom';
                this.state.partColors = {
                    ...this.state.partColors,
                    [key]: normalizeHexColor(event.target.value),
                };
                this.syncCustomizationUi();
                this.scene?.setMaterialConfig({
                    partColors: this.state.partColors,
                    finish: this.state.finish,
                });
                this.applyViewportBackground();
            });
        }

        document.querySelectorAll('.detail-theme-preset-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                this.state.baseColorMode = 'custom';
                this.state.partColors = {
                    bodyColor: normalizeHexColor(btn.dataset.body),
                    topColor: normalizeHexColor(btn.dataset.top),
                    sideColor: normalizeHexColor(btn.dataset.side),
                    bottomColor: normalizeHexColor(btn.dataset.bottom),
                };
                if (btn.dataset.finish) {
                    this.state.finish = btn.dataset.finish;
                }
                this.syncCustomizationUi();
                this.scene?.setMaterialConfig({
                    partColors: this.state.partColors,
                    finish: this.state.finish,
                });
                this.applyViewportBackground();
            });
        });

        document.querySelectorAll('.material-finish-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                const finish = btn.dataset.materialFinish;
                if (!finish) {
                    return;
                }
                this.state.finish = finish;
                this.syncCustomizationUi();
                this.scene?.setMaterialConfig({
                    partColors: this.state.partColors,
                    finish: this.state.finish,
                });
            });
        });

        // Shelf simulator blur & 3s glance test
        this.els.shelfBlurToggle?.addEventListener('click', () => {
            this.clearShelfPulseTimer();
            this.setShelfBlur(!this.state.shelfBlurActive);
        });

        this.els.shelfPulseBtn?.addEventListener('click', () => {
            this.startThreeSecondGlanceTest();
        });

        this.els.resetDemoBtn?.addEventListener('click', () => {
            this.handleResetDemoData();
        });
    }

    setPartColorsAuto() {
        this.state.baseColorMode = 'auto';
        const activeCanvas =
            this.state.activeSource?.canvas || this.state.lastRendered?.sourceCanvas || null;
        const baseHex = activeCanvas ? extractEdgeAccentHex(activeCanvas) : '#2563eb';
        this.state.partColors = derivePartColorsFromHex(baseHex);
        this.syncCustomizationUi();
        this.scene?.setMaterialConfig({
            partColors: this.state.partColors,
            finish: this.state.finish,
        });
        this.applyViewportBackground();
    }

    syncPartColorsFromSourceCanvas(canvas) {
        if (this.state.baseColorMode !== 'auto' || !canvas) {
            return;
        }
        const baseHex = extractEdgeAccentHex(canvas);
        this.state.partColors = derivePartColorsFromHex(baseHex);
        this.syncCustomizationUi();
        this.scene?.setMaterialConfig({
            partColors: this.state.partColors,
            finish: this.state.finish,
        });
        this.applyViewportBackground();
    }

    syncCustomizationUi() {
        const isAuto = this.state.baseColorMode === 'auto';
        const parts = this.state.partColors;

        const map = [
            [this.els.partBodyColor, this.els.partBodyColorHex, parts.bodyColor],
            [this.els.partTopColor, this.els.partTopColorHex, parts.topColor],
            [this.els.partSideColor, this.els.partSideColorHex, parts.sideColor],
            [this.els.partBottomColor, this.els.partBottomColorHex, parts.bottomColor],
        ];
        for (const [inputEl, hexEl, value] of map) {
            if (inputEl) {
                inputEl.value = value;
            }
            if (hexEl) {
                setSafeText(hexEl, value.toUpperCase());
            }
        }

        if (this.els.detailAutoColorsBtn) {
            this.els.detailAutoColorsBtn.setAttribute('aria-pressed', String(isAuto));
            this.els.detailAutoColorsBtn.classList.toggle('bg-blue-600', isAuto);
            this.els.detailAutoColorsBtn.classList.toggle('text-white', isAuto);
            this.els.detailAutoColorsBtn.classList.toggle('border-blue-600', isAuto);
            this.els.detailAutoColorsBtn.classList.toggle('dark:bg-sky-500', isAuto);
            this.els.detailAutoColorsBtn.classList.toggle('dark:text-slate-950', isAuto);
            this.els.detailAutoColorsBtn.classList.toggle('bg-white', !isAuto);
            this.els.detailAutoColorsBtn.classList.toggle('text-slate-700', !isAuto);
            this.els.detailAutoColorsBtn.classList.toggle('border-blue-200', !isAuto);
            this.els.detailAutoColorsBtn.classList.toggle('dark:bg-[#0d182e]', !isAuto);
            this.els.detailAutoColorsBtn.classList.toggle('dark:text-slate-200', !isAuto);
        }

        document.querySelectorAll('.material-finish-btn').forEach((btn) => {
            const active = btn.dataset.materialFinish === this.state.finish;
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
                const [r, g, b] = hexToRgbTuple(this.state.partColors?.bodyColor || '#2563eb');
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
        setSafeText(
            this.els.productNameCounter,
            `${this.els.productNameInput.value.length}/${MAX_PRODUCT_NAME_LENGTH}`,
        );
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
        for (const item of [
            { id: 'preset-1', el: this.els.preset1Btn },
            { id: 'preset-2', el: this.els.preset2Btn },
        ]) {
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

        this.state.uploadSequenceId += 1;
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
        this.syncPartColorsFromSourceCanvas(preset.canvas);
        this.showSelectedSourceCard({
            name: `${preset.label} (${preset.suggestedName})`,
            meta: this.state.activeSource.metaText,
            dataUrl: preset.dataUrl,
        });
        this.state.previewMode = 'live';
        this.renderLiveDraftPreview();
    }

    handleUploadedFile(file) {
        this.highlightPresetButton(null);
        this.state.activeSource = null;
        const sequenceId = ++this.state.uploadSequenceId;

        const runValidation = async () => {
            const check = await validateImageFile(file);
            if (sequenceId !== this.state.uploadSequenceId) {
                return;
            }
            if (!check.valid) {
                this.state.pendingFileError = check.error;
                this.hideSelectedSourceCard();
                this.showFileUploadError(check.error);
                return;
            }

            try {
                const rawDataUrl = await readFileAsDataUrl(file);
                const img = await loadImageElement(rawDataUrl);
                if (sequenceId !== this.state.uploadSequenceId) {
                    return;
                }

                if (
                    img.naturalWidth > MAX_IMAGE_DIMENSION ||
                    img.naturalHeight > MAX_IMAGE_DIMENSION ||
                    img.naturalWidth * img.naturalHeight > MAX_IMAGE_PIXELS
                ) {
                    this.state.pendingFileError = IMAGE_DIMENSION_ERROR;
                    this.state.activeSource = null;
                    this.hideSelectedSourceCard();
                    this.showFileUploadError(IMAGE_DIMENSION_ERROR);
                    return;
                }

                // Re-encode through canvas to strip EXIF/ICC/XMP metadata and trailing payloads
                const canvas = imageToCanvas(img, 1536);
                const cleanDataUrl = canvas.toDataURL('image/png');

                this.state.uploadSequenceId += 1;
        this.state.pendingFileError = null;
                this.state.activeSource = {
                    type: 'upload',
                    label: check.safeName,
                    dataUrl: cleanDataUrl,
                    canvas,
                    metaText: `${check.detectedMime.replace('image/', '').toUpperCase()} • ${formatFileSize(file.size)} • ${img.naturalWidth}x${img.naturalHeight}px`,
                };
                this.hideFileUploadError();
                this.syncPartColorsFromSourceCanvas(canvas);
                this.showSelectedSourceCard({
                    name: check.safeName,
                    meta: this.state.activeSource.metaText,
                    dataUrl: cleanDataUrl,
                });
                this.state.previewMode = 'live';
                this.renderLiveDraftPreview();
            } catch {
                if (sequenceId !== this.state.uploadSequenceId) {
                    return;
                }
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
        const renderedPayload = {
            productName: nameValidation.sanitized,
            shape,
            sourceType: this.state.activeSource.type,
            sourceDataUrl: this.state.activeSource.dataUrl,
            sourceCanvas: this.state.activeSource.canvas,
        };

        this.state.previewMode = 'official';
        this.state.officialRendered = renderedPayload;
        this.state.lastRendered = renderedPayload;
        this.applyRenderedVisuals(renderedPayload, 'official');

        const thumbnailDataUrl = createThumbnailDataUrl(renderedPayload.sourceCanvas);
        const updatedHistory = saveHistoryEntry({
            productName: renderedPayload.productName,
            shape: renderedPayload.shape,
            contrastScore: 100,
            sourceType: renderedPayload.sourceType,
            baseColorMode: this.state.baseColorMode,
            baseColor: this.state.partColors.bodyColor,
            partColors: this.state.partColors,
            finish: this.state.finish,
            thumbnailDataUrl,
            timestamp: new Date().toISOString(),
        });
        this.renderHistoryList(updatedHistory);
        this.syncPreviewModeUi();
        this.hideHistoryFeedback();
    }

    renderLiveDraftPreview() {
        if (!this.state.activeSource || this.state.pendingFileError) {
            return;
        }
        const nameCheck = validateProductName(this.els.productNameInput?.value ?? '');
        const draftPayload = {
            productName: nameCheck.valid ? nameCheck.sanitized : 'Draf Konfigurasi',
            shape: this.getSelectedShape(),
            sourceType: this.state.activeSource.type,
            sourceDataUrl: this.state.activeSource.dataUrl,
            sourceCanvas: this.state.activeSource.canvas,
        };
        this.state.lastRendered = draftPayload;
        this.applyRenderedVisuals(draftPayload, 'live');
    }

    async downloadPackagingSnapshot(format = 'png') {
        const safeFormat = format === 'jpg' ? 'jpg' : 'png';
        const webglCanvas = this.scene?.captureSnapshotCanvas();
        if (!webglCanvas) {
            setSafeText(
                this.els.viewportStatusSubtitle,
                'Kanvas 3D belum siap atau WebGL tidak tersedia untuk mengunduh gambar.',
            );
            return;
        }

        const btn = safeFormat === 'jpg' ? this.els.downloadJpgBtn : this.els.downloadPngBtn;
        if (btn) {
            btn.disabled = true;
        }

        try {
            const productName =
                this.state.lastRendered?.productName ||
                this.els.productNameInput?.value ||
                'ruang-produk-3d';
            const shape = this.state.lastRendered?.shape || this.getSelectedShape();
            const filename = buildSafeExportFilename(productName, shape, safeFormat);

            const exportCanvas = compositeExportCanvas(webglCanvas, {
                format: safeFormat,
                backgroundTemplate: this.state.backgroundTemplate,
                isDark: this.themeManager?.isDark() ?? false,
                accentHex: this.state.partColors?.bodyColor ?? '#2563eb',
            });

            await downloadCanvasAsImage(exportCanvas, {
                filename,
                format: safeFormat,
            });
        } catch {
            setSafeText(
                this.els.viewportStatusSubtitle,
                'Gagal mengekspor gambar 3D. Pastikan browser mendukung unduhan kanvas.',
            );
        } finally {
            if (btn) {
                btn.disabled = false;
            }
        }
    }

    syncPreviewModeUi() {
        const isLive = this.state.previewMode === 'live';
        const hasOfficial = Boolean(this.state.officialRendered) || loadHistory().length > 0;

        if (this.els.previewModeOfficialBtn) {
            this.els.previewModeOfficialBtn.disabled = !hasOfficial;
        }

        const setTabStyle = (btn, active) => {
            if (!btn) {
                return;
            }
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
        };

        setTabStyle(this.els.previewModeLiveBtn, isLive);
        setTabStyle(this.els.previewModeOfficialBtn, !isLive);

        if (this.els.viewportPreviewBadge) {
            if (!this.state.lastRendered) {
                setSafeText(this.els.viewportPreviewBadge, 'Menunggu Desain');
            } else if (isLive) {
                setSafeText(this.els.viewportPreviewBadge, 'Pratinjau Konfigurasi (Real-Time)');
            } else {
                setSafeText(this.els.viewportPreviewBadge, 'Pratinjau Resmi (Riwayat)');
            }
        }
    }

    applyRenderedVisuals(rendered, mode = this.state.previewMode) {
        const { productName, shape, sourceDataUrl, sourceCanvas } = rendered;

        this.scene?.renderPackaging({
            shape,
            sourceCanvas,
            partColors: this.state.partColors,
            finish: this.state.finish,
        });

        setSafeText(this.els.viewportProductTitle, productName);
        setSafeText(this.els.viewportShapeBadge, PACKAGING_SHAPE_LABELS[shape] || 'Kotak Kemasan');
        setSafeText(
            this.els.viewportStatusSubtitle,
            mode === 'live'
                ? 'Pratinjau real-time konfigurasi — klik "Simpan Model Produk" untuk menyimpan ke Pratinjau Resmi'
                : 'Pratinjau Resmi tersimpan di Riwayat Pengujian Lokal — seret untuk rotasi 360 derajat',
        );

        this.syncPreviewModeUi();

        this.renderShelf({
            productName,
            shape,
            dataUrl: sourceDataUrl,
        });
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
            img.decoding = 'async';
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
                    userProduct.shape === 'bottle' || userProduct.shape === 'pump'
                        ? 'rounded-t-2xl rounded-b-lg w-20 sm:w-22'
                        : userProduct.shape === 'jar' || userProduct.shape === 'can'
                          ? 'rounded-xl w-21 sm:w-23'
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
                meta.textContent = PACKAGING_SHAPE_LABELS[userProduct.shape] || 'Kemasan 3D';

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

        setSafeText(
            this.els.shelfStandoutBadge,
            userProduct
                ? `Status Rak: ${PACKAGING_SHAPE_LABELS[userProduct.shape] || 'Aktif'}`
                : 'Status Rak: Placeholder',
        );
    }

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
                thumb.decoding = 'async';
                thumb.loading = 'lazy';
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

            const finishBadge = document.createElement('span');
            finishBadge.className =
                'rounded-md bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-semibold capitalize text-slate-800 dark:bg-slate-800 dark:text-slate-200';
            finishBadge.textContent = item.finish || 'satin';

            const timeEl = document.createElement('span');
            timeEl.className = 'text-[10px] text-slate-500 dark:text-slate-400';
            timeEl.textContent = formatHistoryTimestamp(item.timestamp);

            metaRow.append(shapeBadge, finishBadge, timeEl);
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

        const sequenceId = ++this.state.uploadSequenceId;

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
                if (sequenceId !== this.state.uploadSequenceId) {
                    return;
                }
                sourceCanvas = imageToCanvas(img);
            } catch {
                if (sequenceId !== this.state.uploadSequenceId) {
                    return;
                }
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

        this.state.finish = entry.finish || 'satin';
        if (entry.baseColorMode === 'custom' && entry.partColors) {
            this.state.baseColorMode = 'custom';
            this.state.partColors = entry.partColors;
            this.syncCustomizationUi();
        } else {
            this.state.baseColorMode = 'auto';
            this.syncPartColorsFromSourceCanvas(sourceCanvas);
        }

        const restored = {
            productName: entry.productName,
            shape: entry.shape,
            sourceType: entry.sourceType,
            sourceDataUrl: dataUrl,
            sourceCanvas,
        };
        this.state.previewMode = 'official';
        this.state.officialRendered = restored;
        this.state.lastRendered = restored;
        this.applyRenderedVisuals(restored, 'official');
        this.showHistoryFeedback(`Pratinjau resmi "${entry.productName}" berhasil dimuat dari riwayat.`);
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
        this.state.uploadSequenceId += 1;
        this.state.pendingFileError = null;
        this.state.lastRendered = null;
        this.state.officialRendered = null;
        this.state.previewMode = 'live';
        this.state.baseColorMode = 'auto';
        this.state.partColors = derivePartColorsFromHex('#2563eb');
        this.state.finish = 'satin';
        this.syncCustomizationUi();
        this.scene?.setMaterialConfig({
            partColors: null,
            finish: 'satin',
        });
        this.applyViewportBackground();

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

        this.renderShelf(null);
        this.syncPreviewModeUi();
        this.showHistoryFeedback('Data demo dan riwayat lokal berhasil dibersihkan.');
    }
}
