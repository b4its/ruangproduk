import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
    buildPackagingTexture,
    createBottlePackagingMesh,
    createBoxPackagingMesh,
    createCanPackagingMesh,
    createJarPackagingMesh,
    createPlaceholderPackagingMesh,
    createPumpPackagingMesh,
    createStandingPouchMesh,
    derivePartColorsFromHex,
    disposeObject3D,
    extractEdgeAccentHex,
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
        this.partColors = null;
        this.finish = 'satin';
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

        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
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

        this.ambientLight = new THREE.HemisphereLight(0xe0f2fe, 0x1e3a8a, 0.85);
        this.keyLight = new THREE.DirectionalLight(0xffffff, 2.1);
        this.fillLight = new THREE.DirectionalLight(0x93c5fd, 0.95);
        this.rimLight = new THREE.DirectionalLight(0x38bdf8, 1.05);
        this.scene.add(this.ambientLight, this.keyLight, this.fillLight, this.rimLight);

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

        this.resizeRafId = null;
        this.resizeObserver = new ResizeObserver(() => {
            if (this.resizeRafId) {
                return;
            }
            this.resizeRafId = window.requestAnimationFrame(() => {
                this.resizeRafId = null;
                this.handleResize();
            });
        });
        this.resizeObserver.observe(this.container);

        this.isInViewport = true;
        this.intersectionObserver =
            typeof IntersectionObserver !== 'undefined'
                ? new IntersectionObserver(
                      (entries) => {
                          this.isInViewport = entries[0]?.isIntersecting ?? true;
                          this.syncLoopState();
                      },
                      { threshold: 0.05 },
                  )
                : null;
        this.intersectionObserver?.observe(this.container);

        this.onVisibilityChange = () => this.syncLoopState();
        document.addEventListener('visibilitychange', this.onVisibilityChange);

        this.rafId = null;
        this.animate();
    }

    showPlaceholder() {
        if (!this.webglSupported) {
            return;
        }
        this.currentModelState = null;
        this.replaceActiveMesh(createPlaceholderPackagingMesh(this.isDark, this.partColors));
        this.controls.autoRotate = this.autoRotate;
        this.controls.autoRotateSpeed = 0.85;
    }

    /**
     * Render selected packaging geometry wrapped with 2D design texture
     * and detailed per-part material colors & surface finish.
     *
     * @param {{
     *   shape: 'box' | 'bottle' | 'pouch' | 'can' | 'jar' | 'pump',
     *   sourceCanvas: HTMLCanvasElement,
     *   partColors?: { bodyColor: string, topColor: string, sideColor: string, bottomColor: string } | null,
     *   finish?: string
     * }} params
     */
    renderPackaging({ shape, sourceCanvas, partColors = undefined, finish = undefined }) {
        if (!this.webglSupported || !sourceCanvas) {
            return;
        }

        if (partColors !== undefined) {
            this.partColors = partColors;
        }
        if (finish !== undefined) {
            this.finish = finish;
        }

        const resolvedParts =
            this.partColors || derivePartColorsFromHex(extractEdgeAccentHex(sourceCanvas));

        this.currentModelState = {
            shape,
            sourceCanvas,
            partColors: resolvedParts,
            finish: this.finish,
        };

        const texture = buildPackagingTexture(sourceCanvas);

        let nextGroup;
        if (shape === 'bottle') {
            nextGroup = createBottlePackagingMesh(texture, resolvedParts, this.finish);
        } else if (shape === 'pouch') {
            nextGroup = createStandingPouchMesh(texture, resolvedParts, this.finish);
        } else if (shape === 'can') {
            nextGroup = createCanPackagingMesh(texture, resolvedParts, this.finish);
        } else if (shape === 'jar') {
            nextGroup = createJarPackagingMesh(texture, resolvedParts, this.finish);
        } else if (shape === 'pump') {
            nextGroup = createPumpPackagingMesh(texture, resolvedParts, this.finish);
        } else {
            nextGroup = createBoxPackagingMesh(texture, resolvedParts, this.finish);
        }

        this.replaceActiveMesh(nextGroup);
        this.controls.autoRotate = this.autoRotate;
        this.controls.autoRotateSpeed = 1.15;
    }

    /**
     * Apply per-part colors and surface finish live without resetting camera.
     *
     * @param {{ partColors?: object | null, finish?: string }} config
     */
    setMaterialConfig({ partColors = undefined, finish = undefined } = {}) {
        if (partColors !== undefined) {
            this.partColors = partColors
                ? {
                      bodyColor: normalizeHexColor(partColors.bodyColor),
                      topColor: normalizeHexColor(partColors.topColor),
                      sideColor: normalizeHexColor(partColors.sideColor),
                      bottomColor: normalizeHexColor(partColors.bottomColor),
                  }
                : null;
        }
        if (finish !== undefined) {
            this.finish = finish;
        }

        if (!this.webglSupported) {
            return;
        }

        if (this.currentModelState) {
            this.renderPackaging({
                ...this.currentModelState,
                partColors: this.partColors,
                finish: this.finish,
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

    /**
     * Render a fresh synchronous frame and return the WebGL canvas for 2D export.
     *
     * @returns {HTMLCanvasElement | null}
     */
    captureSnapshotCanvas() {
        if (this.disposed || !this.webglSupported || !this.renderer) {
            return null;
        }
        const gl = this.renderer.getContext?.();
        if (gl && typeof gl.isContextLost === 'function' && gl.isContextLost()) {
            return null;
        }
        this.controls?.update();
        this.renderer.render(this.scene, this.camera);
        return this.renderer.domElement;
    }

    handleResize() {
        if (!this.webglSupported || !this.container) {
            return;
        }
        const width = Math.max(200, this.container.clientWidth);
        const height = Math.max(200, this.container.clientHeight);
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(width, height);
    }

    syncLoopState() {
        if (this.disposed || !this.webglSupported) {
            return;
        }
        const shouldRun = !document.hidden && this.isInViewport;
        if (shouldRun && !this.rafId) {
            this.animate();
        } else if (!shouldRun && this.rafId) {
            window.cancelAnimationFrame(this.rafId);
            this.rafId = null;
        }
    }

    animate() {
        if (this.disposed || !this.webglSupported || document.hidden || !this.isInViewport) {
            this.rafId = null;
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
        if (this.resizeRafId) {
            window.cancelAnimationFrame(this.resizeRafId);
        }
        if (this.resizeObserver) {
            this.resizeObserver.disconnect();
        }
        if (this.intersectionObserver) {
            this.intersectionObserver.disconnect();
        }
        if (this.onVisibilityChange) {
            document.removeEventListener('visibilitychange', this.onVisibilityChange);
        }
        if (this.activeMeshGroup) {
            disposeObject3D(this.activeMeshGroup);
        }
        this.controls?.dispose();
        this.renderer?.dispose();
    }
}
