import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
    buildPackagingTexture,
    createBottlePackagingMesh,
    createBoxPackagingMesh,
    createPlaceholderPackagingMesh,
    createStandingPouchMesh,
    disposeObject3D,
    extractEdgeAccentColor,
    normalizeHexColor,
} from './packagingMeshes.js';

const LIGHTING_PRESETS = {
    studio: {
        ambientColor: 0xe0f2fe,
        ambientIntensity: 0.85,
        keyColor: 0xffffff,
        keyIntensity: 2.1,
        keyPos: [3.2, 4.4, 4.5],
        fillColor: 0x93c5fd,
        fillIntensity: 0.95,
        fillPos: [-4.0, 2.0, 2.6],
        rimColor: 0x38bdf8,
        rimIntensity: 1.05,
        rimPos: [0.5, 3.2, -4.5],
    },
    minimarket: {
        ambientColor: 0xf8fafc,
        ambientIntensity: 1.15,
        keyColor: 0xf0f9ff,
        keyIntensity: 2.35,
        keyPos: [0.5, 5.8, 3.0],
        fillColor: 0xe2e8f0,
        fillIntensity: 1.1,
        fillPos: [-3.2, 4.0, 3.0],
        rimColor: 0xffffff,
        rimIntensity: 0.8,
        rimPos: [2.5, 4.0, -3.5],
    },
    boutique: {
        ambientColor: 0xfef3c7,
        ambientIntensity: 0.65,
        keyColor: 0xffedd5,
        keyIntensity: 2.4,
        keyPos: [2.8, 4.6, 3.8],
        fillColor: 0x60a5fa,
        fillIntensity: 0.72,
        fillPos: [-3.8, 1.5, 2.4],
        rimColor: 0xfbbf24,
        rimIntensity: 1.15,
        rimPos: [-1.2, 3.4, -4.2],
    },
};

/**
 * Create soft floor contact shadow texture below the 3D packaging object.
 *
 * @returns {THREE.CanvasTexture}
 */
function createGroundShadowTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
    grad.addColorStop(0, 'rgba(15, 23, 42, 0.36)');
    grad.addColorStop(0.5, 'rgba(30, 58, 138, 0.14)');
    grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
}

/**
 * Interactive 3D packaging studio viewport built on Three.js + OrbitControls.
 */
export class PackagingStudioScene {
    /**
     * @param {HTMLElement} container
     * @param {{ isDark?: boolean }} options
     */
    constructor(container, { isDark = false } = {}) {
        this.container = container;
        this.isDark = isDark;
        this.autoRotate = true;
        this.lightingMode = 'studio';
        this.baseColorHex = null; // null => auto-match uploaded/preset image
        this.currentModelState = null; // null => placeholder
        this.disposed = false;
        this.webglSupported = true;

        this.scene = new THREE.Scene();

        const width = Math.max(300, container.clientWidth || 640);
        const height = Math.max(300, container.clientHeight || 460);

        this.camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
        this.camera.position.set(2.35, 1.15, 4.15);

        try {
            this.renderer = new THREE.WebGLRenderer({
                antialias: true,
                alpha: true,
                powerPreference: 'high-performance',
            });
        } catch {
            this.webglSupported = false;
            return;
        }

        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        this.renderer.setSize(width, height);
        this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.06;
        this.renderer.domElement.style.display = 'block';
        this.renderer.domElement.style.width = '100%';
        this.renderer.domElement.style.height = '100%';
        this.renderer.domElement.setAttribute('aria-label', 'Kanvas pratinjau kemasan 3D interaktif');

        container.replaceChildren(this.renderer.domElement);

        this.controls = new OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.065;
        this.controls.enablePan = false;
        this.controls.minDistance = 2.5;
        this.controls.maxDistance = 7.8;
        this.controls.maxPolarAngle = Math.PI * 0.88;
        this.controls.autoRotate = true;
        this.controls.autoRotateSpeed = 1.15;

        // Lighting rig
        this.ambientLight = new THREE.HemisphereLight(0xe0f2fe, 0x1e3a8a, 0.85);
        this.keyLight = new THREE.DirectionalLight(0xffffff, 2.1);
        this.fillLight = new THREE.DirectionalLight(0x93c5fd, 0.95);
        this.rimLight = new THREE.DirectionalLight(0x38bdf8, 1.05);
        this.scene.add(this.ambientLight, this.keyLight, this.fillLight, this.rimLight);

        // Subtle shadow pad & studio ring
        const shadowGeo = new THREE.PlaneGeometry(3.2, 3.2);
        const shadowMat = new THREE.MeshBasicMaterial({
            map: createGroundShadowTexture(),
            transparent: true,
            depthWrite: false,
        });
        this.shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
        this.shadowPlane.rotation.x = -Math.PI / 2;
        this.shadowPlane.position.y = -1.24;
        this.scene.add(this.shadowPlane);

        this.turntableRing = new THREE.Mesh(
            new THREE.RingGeometry(1.18, 1.22, 64),
            new THREE.MeshBasicMaterial({
                color: isDark ? 0x38bdf8 : 0x2563eb,
                transparent: true,
                opacity: 0.25,
                side: THREE.DoubleSide,
            }),
        );
        this.turntableRing.rotation.x = -Math.PI / 2;
        this.turntableRing.position.y = -1.235;
        this.scene.add(this.turntableRing);

        this.activeMeshGroup = null;
        this.setLightingMode(this.lightingMode);
        this.showPlaceholder();

        this.resizeObserver = new ResizeObserver(() => this.handleResize());
        this.resizeObserver.observe(this.container);

        this.rafId = null;
        this.animate();
    }

    /**
     * Render default placeholder geometry in initial guest state.
     */
    showPlaceholder() {
        if (!this.webglSupported) {
            return;
        }
        this.currentModelState = null;
        this.replaceActiveMesh(createPlaceholderPackagingMesh(this.isDark, this.baseColorHex));
        this.controls.autoRotate = this.autoRotate;
        this.controls.autoRotateSpeed = 0.85;
    }

    /**
     * Render selected packaging geometry wrapped with 2D design texture
     * and optional saliency heatmap overlay.
     *
     * @param {{
     *   shape: 'box' | 'bottle' | 'pouch',
     *   sourceCanvas: HTMLCanvasElement,
     *   heatmapCanvas?: HTMLCanvasElement | null,
     *   showHeatmapOn3D?: boolean,
     *   heatmapOpacity?: number,
     *   baseColor?: string | null
     * }} params
     */
    renderPackaging({
        shape,
        sourceCanvas,
        heatmapCanvas = null,
        showHeatmapOn3D = false,
        heatmapOpacity = 0.65,
        baseColor = undefined,
    }) {
        if (!this.webglSupported || !sourceCanvas) {
            return;
        }

        if (baseColor !== undefined) {
            this.baseColorHex = baseColor ? normalizeHexColor(baseColor) : null;
        }

        this.currentModelState = {
            shape,
            sourceCanvas,
            heatmapCanvas,
            showHeatmapOn3D,
            heatmapOpacity,
            baseColor: this.baseColorHex,
        };

        const texture = buildPackagingTexture(sourceCanvas, heatmapCanvas, {
            showHeatmap: showHeatmapOn3D,
            heatmapOpacity,
        });
        const accentColor = this.baseColorHex
            ? new THREE.Color(this.baseColorHex)
            : extractEdgeAccentColor(sourceCanvas);

        let nextGroup;
        if (shape === 'bottle') {
            nextGroup = createBottlePackagingMesh(texture, accentColor);
        } else if (shape === 'pouch') {
            nextGroup = createStandingPouchMesh(texture, accentColor);
        } else {
            nextGroup = createBoxPackagingMesh(texture, accentColor);
        }

        this.replaceActiveMesh(nextGroup);
        this.controls.autoRotate = this.autoRotate;
        this.controls.autoRotateSpeed = 1.15;
    }

    /**
     * Re-apply 3D texture when heatmap overlay toggle or opacity changes without resetting camera.
     *
     * @param {{ showHeatmapOn3D: boolean, heatmapOpacity: number }} options
     */
    updateHeatmapProjection({ showHeatmapOn3D, heatmapOpacity }) {
        if (!this.currentModelState || !this.webglSupported) {
            return;
        }
        this.renderPackaging({
            ...this.currentModelState,
            showHeatmapOn3D,
            heatmapOpacity,
        });
    }

    /**
     * Update 3D base color (null = automatically follow uploaded/preset image color).
     *
     * @param {string | null} hexOrNull
     */
    setBaseColor(hexOrNull) {
        this.baseColorHex = hexOrNull ? normalizeHexColor(hexOrNull) : null;
        if (!this.webglSupported) {
            return;
        }
        if (this.currentModelState) {
            this.renderPackaging({
                ...this.currentModelState,
                baseColor: this.baseColorHex,
            });
        } else {
            this.showPlaceholder();
        }
    }

    replaceActiveMesh(nextGroup) {
        if (this.activeMeshGroup) {
            this.scene.remove(this.activeMeshGroup);
            disposeObject3D(this.activeMeshGroup);
        }
        this.activeMeshGroup = nextGroup;
        this.scene.add(this.activeMeshGroup);
    }

    setTheme(isDark) {
        this.isDark = Boolean(isDark);
        if (!this.webglSupported) {
            return;
        }

        if (this.turntableRing?.material) {
            this.turntableRing.material.color.setHex(this.isDark ? 0x38bdf8 : 0x2563eb);
            this.turntableRing.material.opacity = this.isDark ? 0.32 : 0.22;
        }

        if (!this.currentModelState) {
            this.showPlaceholder();
        }
    }

    /**
     * Toggle pure transparent mode (hides studio turntable ring while keeping WebGL alpha clear).
     *
     * @param {boolean} isTransparent
     */
    setTransparentBackdrop(isTransparent) {
        if (!this.webglSupported) {
            return;
        }
        this.renderer?.setClearColor(0x000000, 0);
        if (this.turntableRing) {
            this.turntableRing.visible = !isTransparent;
        }
        if (this.shadowPlane) {
            this.shadowPlane.material.opacity = isTransparent ? 0.45 : 1;
        }
    }

    setLightingMode(mode) {
        if (!LIGHTING_PRESETS[mode] || !this.webglSupported) {
            return;
        }
        this.lightingMode = mode;
        const cfg = LIGHTING_PRESETS[mode];

        this.ambientLight.color.setHex(cfg.ambientColor);
        this.ambientLight.intensity = cfg.ambientIntensity;

        this.keyLight.color.setHex(cfg.keyColor);
        this.keyLight.intensity = cfg.keyIntensity;
        this.keyLight.position.set(...cfg.keyPos);

        this.fillLight.color.setHex(cfg.fillColor);
        this.fillLight.intensity = cfg.fillIntensity;
        this.fillLight.position.set(...cfg.fillPos);

        this.rimLight.color.setHex(cfg.rimColor);
        this.rimLight.intensity = cfg.rimIntensity;
        this.rimLight.position.set(...cfg.rimPos);
    }

    setAutoRotate(enabled) {
        this.autoRotate = Boolean(enabled);
        if (this.controls) {
            this.controls.autoRotate = this.autoRotate;
        }
    }

    resetCamera() {
        if (!this.controls) {
            return;
        }
        this.camera.position.set(2.35, 1.15, 4.15);
        this.controls.target.set(0, 0, 0);
        this.controls.update();
    }

    handleResize() {
        if (!this.webglSupported || !this.container) {
            return;
        }
        const width = Math.max(240, this.container.clientWidth);
        const height = Math.max(240, this.container.clientHeight);
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(width, height);
    }

    animate() {
        if (this.disposed || !this.webglSupported) {
            return;
        }
        this.rafId = window.requestAnimationFrame(() => this.animate());
        this.controls.update();
        this.renderer.render(this.scene, this.camera);
    }

    dispose() {
        this.disposed = true;
        if (this.rafId) {
            window.cancelAnimationFrame(this.rafId);
        }
        if (this.resizeObserver) {
            this.resizeObserver.disconnect();
        }
        if (this.activeMeshGroup) {
            disposeObject3D(this.activeMeshGroup);
        }
        this.controls?.dispose();
        this.renderer?.dispose();
    }
}
