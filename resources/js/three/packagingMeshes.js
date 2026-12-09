import * as THREE from 'three';

const HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;

export const MATERIAL_FINISH_PRESETS = {
    matte: { roughness: 0.78, metalness: 0.04, clearcoat: 0.0 },
    satin: { roughness: 0.38, metalness: 0.08, clearcoat: 0.28 },
    glossy: { roughness: 0.14, metalness: 0.06, clearcoat: 0.85 },
    metallic: { roughness: 0.24, metalness: 0.72, clearcoat: 0.42 },
};

/**
 * Normalize a CSS hex color string to lowercase #rrggbb.
 *
 * @param {unknown} value
 * @param {string} fallback
 * @returns {string}
 */
export function normalizeHexColor(value, fallback = '#2563eb') {
    if (typeof value === 'string' && HEX_COLOR_PATTERN.test(value.trim())) {
        return value.trim().toLowerCase();
    }
    return fallback;
}

/**
 * Resolve surface material properties for a finish preset.
 *
 * @param {string} finish
 * @returns {{ roughness: number, metalness: number, clearcoat: number }}
 */
export function getMaterialFinishProps(finish) {
    return MATERIAL_FINISH_PRESETS[finish] || MATERIAL_FINISH_PRESETS.satin;
}

/**
 * Sample average perimeter color from a packaging design canvas so side panels,
 * caps, and bottle bodies harmonize naturally with the uploaded 2D label.
 *
 * @param {HTMLCanvasElement} canvas
 * @returns {THREE.Color}
 */
export function extractEdgeAccentColor(canvas) {
    try {
        const probe = document.createElement('canvas');
        probe.width = 24;
        probe.height = 24;
        const ctx = probe.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(canvas, 0, 0, 24, 24);
        const data = ctx.getImageData(0, 0, 24, 24).data;

        let rSum = 0;
        let gSum = 0;
        let bSum = 0;
        let count = 0;

        for (let y = 0; y < 24; y++) {
            for (let x = 0; x < 24; x++) {
                if (x < 2 || x > 21 || y < 2 || y > 21) {
                    const idx = (y * 24 + x) * 4;
                    rSum += data[idx];
                    gSum += data[idx + 1];
                    bSum += data[idx + 2];
                    count++;
                }
            }
        }

        if (count > 0) {
            return new THREE.Color(
                rSum / (count * 255),
                gSum / (count * 255),
                bSum / (count * 255),
            );
        }
    } catch {
        // Fallback neutral royal blue
    }

    return new THREE.Color('#1d4ed8');
}

/**
 * Extract the dominant perimeter color of a 2D packaging canvas as #rrggbb hex.
 *
 * @param {HTMLCanvasElement} canvas
 * @returns {string}
 */
export function extractEdgeAccentHex(canvas) {
    return `#${extractEdgeAccentColor(canvas).getHexString()}`;
}

/**
 * Derive harmonized default part colors from a base hex color.
 *
 * @param {string} baseHex
 * @returns {{ bodyColor: string, topColor: string, sideColor: string, bottomColor: string }}
 */
export function derivePartColorsFromHex(baseHex) {
    const base = new THREE.Color(normalizeHexColor(baseHex, '#2563eb'));
    const top = base.clone().lerp(new THREE.Color('#0f172a'), 0.45);
    const side = base.clone().lerp(new THREE.Color('#ffffff'), 0.14);
    const bottom = base.clone().lerp(new THREE.Color('#0f172a'), 0.25);

    return {
        bodyColor: `#${base.getHexString()}`,
        topColor: `#${top.getHexString()}`,
        sideColor: `#${side.getHexString()}`,
        bottomColor: `#${bottom.getHexString()}`,
    };
}

/**
 * Build a clean Three.js CanvasTexture from a 2D packaging canvas.
 *
 * @param {HTMLCanvasElement} sourceCanvas
 * @returns {THREE.CanvasTexture}
 */
export function buildPackagingTexture(sourceCanvas) {
    const out = document.createElement('canvas');
    out.width = sourceCanvas.width;
    out.height = sourceCanvas.height;
    const ctx = out.getContext('2d');

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.drawImage(sourceCanvas, 0, 0, out.width, out.height);

    const texture = new THREE.CanvasTexture(out);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    texture.needsUpdate = true;
    return texture;
}

/**
 * Create a procedural cardstock side/top panel texture matching the chosen panel color.
 *
 * @param {THREE.Color} baseColor
 * @returns {THREE.CanvasTexture}
 */
function buildCartonSideTexture(baseColor) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    const hex = `#${baseColor.getHexString()}`;
    ctx.fillStyle = hex;
    ctx.fillRect(0, 0, 256, 256);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    for (let y = 0; y < 256; y += 6) {
        ctx.fillRect(0, y, 256, 1);
    }

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 4;
    ctx.strokeRect(14, 14, 228, 228);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
}

function makePhysicalMat(hexColor, finishProps, extra = {}) {
    return new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(normalizeHexColor(hexColor)),
        roughness: finishProps.roughness,
        metalness: finishProps.metalness,
        clearcoat: finishProps.clearcoat,
        clearcoatRoughness: Math.max(0.08, finishProps.roughness * 0.5),
        ...extra,
    });
}

function resolveParts(partColors, fallbackHex = '#2563eb') {
    const defaults = derivePartColorsFromHex(fallbackHex);
    return {
        bodyColor: normalizeHexColor(partColors?.bodyColor, defaults.bodyColor),
        topColor: normalizeHexColor(partColors?.topColor, defaults.topColor),
        sideColor: normalizeHexColor(partColors?.sideColor, defaults.sideColor),
        bottomColor: normalizeHexColor(partColors?.bottomColor, defaults.bottomColor),
    };
}

/**
 * Composite the 2D packaging artwork at its natural aspect ratio onto a cylindrical
 * wrap-around label texture so typography is never stretched around cylindrical models.
 *
 * @param {THREE.Texture} artworkTexture
 * @param {THREE.Color} bodyColor
 * @param {number} wrapAspectRatio
 * @returns {THREE.Texture}
 */
function buildCylindricalWrapTexture(artworkTexture, bodyColor, wrapAspectRatio = 3.1) {
    const img = artworkTexture?.image;
    if (!img || !img.width || !img.height) {
        return artworkTexture;
    }

    const wrapW = 2048;
    const wrapH = Math.round(wrapW / wrapAspectRatio);
    const canvas = document.createElement('canvas');
    canvas.width = wrapW;
    canvas.height = wrapH;
    const ctx = canvas.getContext('2d');

    const baseHex = `#${bodyColor.getHexString()}`;
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, wrapW, wrapH);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.fillRect(0, 0, wrapW, 10);
    ctx.fillRect(0, wrapH - 10, wrapW, 10);

    const artAspect = img.width / img.height;
    const drawH = wrapH - 28;
    const drawW = Math.min(wrapW * 0.44, drawH * artAspect);
    const frontX = (wrapW - drawW) / 2;
    ctx.drawImage(img, frontX, 14, drawW, drawH);

    const backScale = 0.82;
    const backW = drawW * backScale;
    const backH = drawH * backScale;
    const backY = (wrapH - backH) / 2;
    ctx.save();
    ctx.globalAlpha = 0.34;
    ctx.drawImage(img, -backW / 2, backY, backW, backH);
    ctx.drawImage(img, wrapW - backW / 2, backY, backW, backH);
    ctx.restore();

    const wrapTex = new THREE.CanvasTexture(canvas);
    wrapTex.colorSpace = THREE.SRGBColorSpace;
    wrapTex.anisotropy = 8;
    wrapTex.needsUpdate = true;
    return wrapTex;
}

/**
 * Create default placeholder 3D blueprint box shown when Guest Mode first loads.
 *
 * @param {boolean} isDark
 * @param {object | null} partColors
 * @returns {THREE.Group}
 */
export function createPlaceholderPackagingMesh(isDark = false, partColors = null) {
    const group = new THREE.Group();
    const resolvedSide = partColors?.sideColor ? normalizeHexColor(partColors.sideColor) : null;
    const resolvedTop = partColors?.topColor ? normalizeHexColor(partColors.topColor) : null;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 640;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = isDark ? '#0f172a' : '#eff6ff';
    ctx.fillRect(0, 0, 512, 640);

    ctx.strokeStyle = isDark ? 'rgba(56, 189, 248, 0.16)' : 'rgba(37, 99, 235, 0.14)';
    ctx.lineWidth = 2;
    for (let x = 0; x <= 512; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 640);
        ctx.stroke();
    }
    for (let y = 0; y <= 640; y += 32) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(512, y);
        ctx.stroke();
    }

    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 6;
    ctx.strokeRect(28, 28, 456, 584);

    ctx.fillStyle = '#2563eb';
    ctx.beginPath();
    ctx.arc(256, 245, 78, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 5;
    ctx.strokeRect(222, 211, 68, 68);
    ctx.beginPath();
    ctx.moveTo(222, 228);
    ctx.lineTo(290, 228);
    ctx.stroke();

    ctx.fillStyle = isDark ? '#e2e8f0' : '#0f172a';
    ctx.font = '700 32px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('RUANG PRODUK', 256, 390);

    ctx.fillStyle = isDark ? '#38bdf8' : '#1d4ed8';
    ctx.font = '600 20px sans-serif';
    ctx.fillText('MODEL PLACEHOLDER 3D', 256, 430);

    ctx.fillStyle = isDark ? '#94a3b8' : '#475569';
    ctx.font = '500 17px sans-serif';
    ctx.fillText('Pilih Preset atau Unggah Desain 2D', 256, 482);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;

    const geo = new THREE.BoxGeometry(1.56, 2.08, 0.88);
    const sideMat = new THREE.MeshStandardMaterial({
        color: resolvedSide || (isDark ? '#1e3a8a' : '#dbeafe'),
        roughness: 0.45,
        metalness: 0.08,
    });
    const topMat = new THREE.MeshStandardMaterial({
        color: resolvedTop || (isDark ? '#172554' : '#bfdbfe'),
        roughness: 0.45,
        metalness: 0.08,
    });
    const faceMat = new THREE.MeshStandardMaterial({
        map: texture,
        roughness: 0.35,
        metalness: 0.05,
    });

    const box = new THREE.Mesh(geo, [sideMat, sideMat, topMat, topMat, faceMat, faceMat]);
    box.castShadow = true;
    box.receiveShadow = true;
    group.add(box);

    const wire = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(1.62, 2.14, 0.94)),
        new THREE.LineBasicMaterial({
            color: isDark ? '#38bdf8' : '#2563eb',
            transparent: true,
            opacity: 0.45,
        }),
    );
    group.add(wire);

    return group;
}

/**
 * 1. Kotak Kemasan ('box')
 */
export function createBoxPackagingMesh(artworkTexture, partColors, finish = 'satin') {
    const group = new THREE.Group();
    const parts = resolveParts(partColors);
    const finishProps = getMaterialFinishProps(finish);

    const width = 1.62;
    const height = 2.26;
    const depth = 0.88;

    const sideTexture = buildCartonSideTexture(new THREE.Color(parts.sideColor));

    const frontBackMat = new THREE.MeshPhysicalMaterial({
        map: artworkTexture,
        roughness: finishProps.roughness,
        metalness: finishProps.metalness * 0.35,
        clearcoat: finishProps.clearcoat,
    });

    const sideMat = new THREE.MeshPhysicalMaterial({
        map: sideTexture,
        roughness: Math.min(0.88, finishProps.roughness + 0.1),
        metalness: finishProps.metalness,
        clearcoat: finishProps.clearcoat * 0.6,
    });

    const topMat = makePhysicalMat(parts.topColor, finishProps);
    const bottomMat = makePhysicalMat(parts.bottomColor, finishProps);

    const boxGeo = new THREE.BoxGeometry(width, height, depth);
    const boxMesh = new THREE.Mesh(boxGeo, [
        sideMat,
        sideMat,
        topMat,
        bottomMat,
        frontBackMat,
        frontBackMat,
    ]);
    boxMesh.castShadow = true;
    boxMesh.receiveShadow = true;
    group.add(boxMesh);

    // Top tuck-flap accent lid
    const flapGeo = new THREE.BoxGeometry(width * 0.95, 0.032, depth * 0.9);
    const flapMat = makePhysicalMat(parts.topColor, finishProps);
    const flap = new THREE.Mesh(flapGeo, flapMat);
    flap.position.y = height / 2 + 0.014;
    group.add(flap);

    return group;
}

/**
 * 2. Botol ('bottle')
 */
export function createBottlePackagingMesh(artworkTexture, partColors, finish = 'glossy') {
    const group = new THREE.Group();
    const parts = resolveParts(partColors);
    const finishProps = getMaterialFinishProps(finish);

    const points = [
        new THREE.Vector2(0.0, -1.16),
        new THREE.Vector2(0.58, -1.16),
        new THREE.Vector2(0.66, -1.09),
        new THREE.Vector2(0.67, -1.02),
        new THREE.Vector2(0.67, 0.42),
        new THREE.Vector2(0.64, 0.56),
        new THREE.Vector2(0.42, 0.78),
        new THREE.Vector2(0.24, 0.91),
        new THREE.Vector2(0.23, 1.04),
        new THREE.Vector2(0.26, 1.06),
        new THREE.Vector2(0.22, 1.09),
        new THREE.Vector2(0.0, 1.09),
    ];

    const bodyGeo = new THREE.LatheGeometry(points, 64);
    const bodyMat = makePhysicalMat(parts.bodyColor, finishProps);
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    group.add(bodyMesh);

    // Bottom base ring
    const baseGeo = new THREE.CylinderGeometry(0.63, 0.59, 0.09, 48);
    const baseMat = makePhysicalMat(parts.bottomColor, finishProps);
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.position.y = -1.13;
    group.add(baseMesh);

    // Screw cap (topColor)
    const capGeo = new THREE.CylinderGeometry(0.265, 0.275, 0.34, 48);
    const capMat = makePhysicalMat(parts.topColor, finishProps);
    const capMesh = new THREE.Mesh(capGeo, capMat);
    capMesh.position.y = 1.2;
    capMesh.castShadow = true;
    group.add(capMesh);

    // Neck collar ring (sideColor)
    const ringGeo = new THREE.TorusGeometry(0.255, 0.024, 16, 48);
    const ringMat = makePhysicalMat(parts.sideColor, {
        roughness: Math.max(0.18, finishProps.roughness * 0.7),
        metalness: Math.max(0.35, finishProps.metalness),
        clearcoat: 0.5,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI / 2;
    ringMesh.position.y = 1.03;
    group.add(ringMesh);

    // Wrap-around label sleeve
    const labelGeo = new THREE.CylinderGeometry(0.678, 0.678, 1.38, 64, 1, true);
    labelGeo.rotateY(Math.PI);
    const wrapTexture = buildCylindricalWrapTexture(
        artworkTexture,
        new THREE.Color(parts.bodyColor),
        (2 * Math.PI * 0.678) / 1.38,
    );
    if (wrapTexture !== artworkTexture) {
        artworkTexture.dispose();
    }

    const labelMat = new THREE.MeshPhysicalMaterial({
        map: wrapTexture,
        roughness: Math.min(0.65, finishProps.roughness + 0.08),
        metalness: finishProps.metalness * 0.3,
        clearcoat: finishProps.clearcoat * 0.7,
        side: THREE.FrontSide,
    });
    const labelMesh = new THREE.Mesh(labelGeo, labelMat);
    labelMesh.position.y = -0.31;
    labelMesh.castShadow = true;
    group.add(labelMesh);

    return group;
}

/**
 * 3. Standing Pouch ('pouch')
 */
export function createStandingPouchMesh(artworkTexture, partColors, finish = 'satin') {
    const group = new THREE.Group();
    const parts = resolveParts(partColors);
    const finishProps = getMaterialFinishProps(finish);

    const width = 1.66;
    const height = 2.26;
    const segX = 28;
    const segY = 36;

    const geo = new THREE.BoxGeometry(width, height, 1.0, segX, segY, 2);
    const pos = geo.attributes.position;

    for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const z = pos.getZ(i);

        const nx = x / (width * 0.5);
        const ny = (y + height * 0.5) / height;

        const widthTaper = 1.0 - 0.055 * ny + 0.04 * Math.sin(ny * Math.PI);
        pos.setX(i, x * widthTaper);

        let halfDepth;
        if (ny > 0.88) {
            halfDepth = 0.025;
        } else if (ny < 0.06) {
            halfDepth = 0.22 + (ny / 0.06) * 0.14;
        } else {
            const bodyT = (ny - 0.06) / 0.82;
            halfDepth = 0.36 * Math.sin((1 - bodyT * 0.88) * (Math.PI * 0.5)) + 0.03;
        }

        const edgePinch = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(nx), 2.8)), 0.55);
        pos.setZ(i, z * (0.04 + halfDepth * 2.0 * edgePinch));
    }

    geo.computeVertexNormals();

    const artworkMat = new THREE.MeshPhysicalMaterial({
        map: artworkTexture,
        roughness: finishProps.roughness,
        metalness: finishProps.metalness * 0.3,
        clearcoat: finishProps.clearcoat,
    });
    const sideSealMat = makePhysicalMat(parts.sideColor, finishProps);
    const topSealMat = makePhysicalMat(parts.topColor, finishProps);
    const bottomSealMat = makePhysicalMat(parts.bottomColor, finishProps);

    const pouchMesh = new THREE.Mesh(geo, [
        sideSealMat,
        sideSealMat,
        topSealMat,
        bottomSealMat,
        artworkMat,
        artworkMat,
    ]);
    pouchMesh.castShadow = true;
    pouchMesh.receiveShadow = true;
    group.add(pouchMesh);

    // Top zip-lock & heat-seal strip (topColor)
    const zipGeo = new THREE.BoxGeometry(width * 0.92, 0.065, 0.075);
    const zipMat = makePhysicalMat(parts.topColor, finishProps);
    const zipBar = new THREE.Mesh(zipGeo, zipMat);
    zipBar.position.y = height * 0.5 - 0.16;
    group.add(zipBar);

    return group;
}

/**
 * 4. Kaleng Minuman ('can')
 */
export function createCanPackagingMesh(artworkTexture, partColors, finish = 'metallic') {
    const group = new THREE.Group();
    const parts = resolveParts(partColors);
    const finishProps = getMaterialFinishProps(finish);

    const points = [
        new THREE.Vector2(0.0, -1.08),
        new THREE.Vector2(0.5, -1.08),
        new THREE.Vector2(0.56, -1.02),
        new THREE.Vector2(0.62, -0.92),
        new THREE.Vector2(0.62, 0.84),
        new THREE.Vector2(0.55, 0.98),
        new THREE.Vector2(0.54, 1.04),
        new THREE.Vector2(0.57, 1.07),
        new THREE.Vector2(0.0, 1.07),
    ];

    const bodyGeo = new THREE.LatheGeometry(points, 64);
    const bodyMat = makePhysicalMat(parts.bodyColor, finishProps);
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    group.add(bodyMesh);

    // Top aluminum lid & pull-tab (topColor)
    const lidGeo = new THREE.CylinderGeometry(0.56, 0.56, 0.04, 48);
    const lidMat = makePhysicalMat(parts.topColor, {
        roughness: 0.22,
        metalness: 0.78,
        clearcoat: 0.35,
    });
    const lidMesh = new THREE.Mesh(lidGeo, lidMat);
    lidMesh.position.y = 1.06;
    group.add(lidMesh);

    const tabGeo = new THREE.BoxGeometry(0.14, 0.025, 0.28);
    const tabMesh = new THREE.Mesh(tabGeo, lidMat);
    tabMesh.position.set(0, 1.09, 0.1);
    group.add(tabMesh);

    // Shoulder trim ring (sideColor)
    const collarGeo = new THREE.TorusGeometry(0.57, 0.022, 14, 48);
    const collarMat = makePhysicalMat(parts.sideColor, finishProps);
    const collarMesh = new THREE.Mesh(collarGeo, collarMat);
    collarMesh.rotation.x = Math.PI / 2;
    collarMesh.position.y = 0.96;
    group.add(collarMesh);

    // Bottom chime rim (bottomColor)
    const chimeGeo = new THREE.CylinderGeometry(0.57, 0.52, 0.08, 48);
    const chimeMat = makePhysicalMat(parts.bottomColor, finishProps);
    const chimeMesh = new THREE.Mesh(chimeGeo, chimeMat);
    chimeMesh.position.y = -1.05;
    group.add(chimeMesh);

    // Wrap label around cylindrical wall
    const labelGeo = new THREE.CylinderGeometry(0.626, 0.626, 1.66, 64, 1, true);
    labelGeo.rotateY(Math.PI);
    const wrapTexture = buildCylindricalWrapTexture(
        artworkTexture,
        new THREE.Color(parts.bodyColor),
        (2 * Math.PI * 0.626) / 1.66,
    );
    if (wrapTexture !== artworkTexture) {
        artworkTexture.dispose();
    }

    const labelMat = new THREE.MeshPhysicalMaterial({
        map: wrapTexture,
        roughness: finishProps.roughness,
        metalness: finishProps.metalness * 0.35,
        clearcoat: finishProps.clearcoat,
        side: THREE.FrontSide,
    });
    const labelMesh = new THREE.Mesh(labelGeo, labelMat);
    labelMesh.position.y = -0.04;
    group.add(labelMesh);

    return group;
}

/**
 * 5. Toples / Jar ('jar')
 */
export function createJarPackagingMesh(artworkTexture, partColors, finish = 'glossy') {
    const group = new THREE.Group();
    const parts = resolveParts(partColors);
    const finishProps = getMaterialFinishProps(finish);

    const points = [
        new THREE.Vector2(0.0, -0.92),
        new THREE.Vector2(0.72, -0.92),
        new THREE.Vector2(0.8, -0.84),
        new THREE.Vector2(0.8, 0.56),
        new THREE.Vector2(0.74, 0.7),
        new THREE.Vector2(0.68, 0.74),
        new THREE.Vector2(0.0, 0.74),
    ];

    const bodyGeo = new THREE.LatheGeometry(points, 64);
    const bodyMat = makePhysicalMat(parts.bodyColor, finishProps);
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    group.add(bodyMesh);

    // Wide screw lid (topColor)
    const lidGeo = new THREE.CylinderGeometry(0.74, 0.75, 0.32, 64);
    const lidMat = makePhysicalMat(parts.topColor, finishProps);
    const lidMesh = new THREE.Mesh(lidGeo, lidMat);
    lidMesh.position.y = 0.88;
    lidMesh.castShadow = true;
    group.add(lidMesh);

    // Neck collar band (sideColor)
    const collarGeo = new THREE.CylinderGeometry(0.755, 0.755, 0.06, 64);
    const collarMat = makePhysicalMat(parts.sideColor, finishProps);
    const collarMesh = new THREE.Mesh(collarGeo, collarMat);
    collarMesh.position.y = 0.71;
    group.add(collarMesh);

    // Base plinth (bottomColor)
    const baseGeo = new THREE.CylinderGeometry(0.77, 0.72, 0.09, 64);
    const baseMat = makePhysicalMat(parts.bottomColor, finishProps);
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.position.y = -0.89;
    group.add(baseMesh);

    // Front wrap label
    const labelGeo = new THREE.CylinderGeometry(0.808, 0.808, 1.24, 64, 1, true);
    labelGeo.rotateY(Math.PI);
    const wrapTexture = buildCylindricalWrapTexture(
        artworkTexture,
        new THREE.Color(parts.bodyColor),
        (2 * Math.PI * 0.808) / 1.24,
    );
    if (wrapTexture !== artworkTexture) {
        artworkTexture.dispose();
    }
    const labelMat = new THREE.MeshPhysicalMaterial({
        map: wrapTexture,
        roughness: Math.min(0.7, finishProps.roughness + 0.06),
        metalness: finishProps.metalness * 0.25,
        clearcoat: finishProps.clearcoat * 0.7,
        side: THREE.FrontSide,
    });
    const labelMesh = new THREE.Mesh(labelGeo, labelMat);
    labelMesh.position.y = -0.14;
    group.add(labelMesh);

    return group;
}

/**
 * 6. Botol Pump / Skincare ('pump')
 */
export function createPumpPackagingMesh(artworkTexture, partColors, finish = 'satin') {
    const group = new THREE.Group();
    const parts = resolveParts(partColors);
    const finishProps = getMaterialFinishProps(finish);

    // Sleek cosmetic bottle body
    const points = [
        new THREE.Vector2(0.0, -1.14),
        new THREE.Vector2(0.52, -1.14),
        new THREE.Vector2(0.58, -1.06),
        new THREE.Vector2(0.58, 0.45),
        new THREE.Vector2(0.46, 0.62),
        new THREE.Vector2(0.24, 0.72),
        new THREE.Vector2(0.0, 0.72),
    ];

    const bodyGeo = new THREE.LatheGeometry(points, 64);
    const bodyMat = makePhysicalMat(parts.bodyColor, finishProps);
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    group.add(bodyMesh);

    // Bottom base rim (bottomColor)
    const baseGeo = new THREE.CylinderGeometry(0.56, 0.52, 0.08, 48);
    const baseMat = makePhysicalMat(parts.bottomColor, finishProps);
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.position.y = -1.11;
    group.add(baseMesh);

    // Pump collar & stem (sideColor)
    const collarGeo = new THREE.CylinderGeometry(0.25, 0.27, 0.24, 48);
    const collarMat = makePhysicalMat(parts.sideColor, finishProps);
    const collarMesh = new THREE.Mesh(collarGeo, collarMat);
    collarMesh.position.y = 0.82;
    group.add(collarMesh);

    const stemGeo = new THREE.CylinderGeometry(0.065, 0.065, 0.24, 32);
    const stemMesh = new THREE.Mesh(stemGeo, collarMat);
    stemMesh.position.y = 1.02;
    group.add(stemMesh);

    // Pump head & spout nozzle (topColor)
    const topMat = makePhysicalMat(parts.topColor, finishProps);
    const headGeo = new THREE.CylinderGeometry(0.16, 0.17, 0.14, 32);
    const headMesh = new THREE.Mesh(headGeo, topMat);
    headMesh.position.y = 1.16;
    headMesh.castShadow = true;
    group.add(headMesh);

    const spoutGeo = new THREE.BoxGeometry(0.1, 0.065, 0.34);
    const spoutMesh = new THREE.Mesh(spoutGeo, topMat);
    spoutMesh.position.set(0, 1.17, 0.2);
    spoutMesh.rotation.x = 0.12;
    group.add(spoutMesh);

    // Front wrap label
    const labelGeo = new THREE.CylinderGeometry(0.588, 0.588, 1.32, 64, 1, true);
    labelGeo.rotateY(Math.PI);
    const wrapTexture = buildCylindricalWrapTexture(
        artworkTexture,
        new THREE.Color(parts.bodyColor),
        (2 * Math.PI * 0.588) / 1.32,
    );
    if (wrapTexture !== artworkTexture) {
        artworkTexture.dispose();
    }
    const labelMat = new THREE.MeshPhysicalMaterial({
        map: wrapTexture,
        roughness: finishProps.roughness,
        metalness: finishProps.metalness * 0.3,
        clearcoat: finishProps.clearcoat,
        side: THREE.FrontSide,
    });
    const labelMesh = new THREE.Mesh(labelGeo, labelMat);
    labelMesh.position.y = -0.32;
    group.add(labelMesh);

    return group;
}

/**
 * Recursively dispose geometries, materials, and textures in a Three.js Group.
 *
 * @param {THREE.Object3D | null} root
 */
export function disposeObject3D(root) {
    if (!root) {
        return;
    }

    root.traverse((child) => {
        if (child.geometry) {
            child.geometry.dispose();
        }
        if (child.material) {
            const materials = Array.isArray(child.material) ? child.material : [child.material];
            for (const mat of materials) {
                if (mat.map) {
                    mat.map.dispose();
                }
                mat.dispose();
            }
        }
    });
}
