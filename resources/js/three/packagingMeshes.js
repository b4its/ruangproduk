import * as THREE from 'three';

const HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;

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
 * Build a clean Three.js CanvasTexture optionally composited with the saliency heatmap.
 *
 * @param {HTMLCanvasElement} sourceCanvas
 * @param {HTMLCanvasElement | null} heatmapCanvas
 * @param {{ showHeatmap?: boolean, heatmapOpacity?: number }} options
 * @returns {THREE.CanvasTexture}
 */
export function buildPackagingTexture(
    sourceCanvas,
    heatmapCanvas = null,
    { showHeatmap = false, heatmapOpacity = 0.65 } = {},
) {
    const out = document.createElement('canvas');
    out.width = sourceCanvas.width;
    out.height = sourceCanvas.height;
    const ctx = out.getContext('2d');

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.drawImage(sourceCanvas, 0, 0, out.width, out.height);

    if (showHeatmap && heatmapCanvas && heatmapOpacity > 0) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, Math.max(0, heatmapOpacity));
        ctx.drawImage(heatmapCanvas, 0, 0, out.width, out.height);
        ctx.restore();
    }

    const texture = new THREE.CanvasTexture(out);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    texture.needsUpdate = true;
    return texture;
}

/**
 * Create a procedural cardstock side/top panel texture matching the main label border color.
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

    // Subtle paper grain & fold trim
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

/**
 * Create default placeholder 3D blueprint box shown when Guest Mode first loads.
 *
 * @param {boolean} isDark
 * @param {string | null} baseColorHex
 * @returns {THREE.Group}
 */
export function createPlaceholderPackagingMesh(isDark = false, baseColorHex = null) {
    const group = new THREE.Group();
    const resolvedAccent = baseColorHex ? normalizeHexColor(baseColorHex) : null;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 640;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = isDark ? '#0f172a' : '#eff6ff';
    ctx.fillRect(0, 0, 512, 640);

    // Blueprint grid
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
        color: resolvedAccent || (isDark ? '#1e3a8a' : '#dbeafe'),
        roughness: 0.45,
        metalness: 0.08,
    });
    const faceMat = new THREE.MeshStandardMaterial({
        map: texture,
        roughness: 0.35,
        metalness: 0.05,
    });

    const box = new THREE.Mesh(geo, [sideMat, sideMat, sideMat, sideMat, faceMat, faceMat]);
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
 * Create a realistic folding carton box ('Kotak Kemasan') with front/back label artwork
 * and harmonized matte cardstock sides/flaps.
 *
 * @param {THREE.Texture} artworkTexture
 * @param {THREE.Color} accentColor
 * @returns {THREE.Group}
 */
export function createBoxPackagingMesh(artworkTexture, accentColor) {
    const group = new THREE.Group();

    const width = 1.62;
    const height = 2.26;
    const depth = 0.88;

    const sideTexture = buildCartonSideTexture(accentColor);

    const frontBackMat = new THREE.MeshStandardMaterial({
        map: artworkTexture,
        roughness: 0.34,
        metalness: 0.04,
    });

    const sideMat = new THREE.MeshStandardMaterial({
        map: sideTexture,
        roughness: 0.56,
        metalness: 0.04,
    });

    const topBottomMat = new THREE.MeshStandardMaterial({
        color: accentColor.clone().multiplyScalar(0.92),
        roughness: 0.6,
        metalness: 0.04,
    });

    const boxGeo = new THREE.BoxGeometry(width, height, depth);
    const boxMesh = new THREE.Mesh(boxGeo, [
        sideMat,
        sideMat,
        topBottomMat,
        topBottomMat,
        frontBackMat,
        frontBackMat,
    ]);
    boxMesh.castShadow = true;
    boxMesh.receiveShadow = true;
    group.add(boxMesh);

    // Subtle tuck-flap seam ridge along top face for retail carton realism
    const flapGeo = new THREE.BoxGeometry(width * 0.96, 0.02, depth * 0.92);
    const flapMat = new THREE.MeshStandardMaterial({
        color: accentColor.clone().lerp(new THREE.Color('#ffffff'), 0.12),
        roughness: 0.5,
    });
    const flap = new THREE.Mesh(flapGeo, flapMat);
    flap.position.y = height / 2 + 0.01;
    group.add(flap);

    return group;
}

/**
 * Create a realistic retail bottle ('Botol') using LatheGeometry for body/neck/cap
 * plus a crisp cylindrical wrap-around 2D label sleeve.
 *
 * @param {THREE.Texture} artworkTexture
 * @param {THREE.Color} accentColor
 * @returns {THREE.Group}
 */
export function createBottlePackagingMesh(artworkTexture, accentColor) {
    const group = new THREE.Group();

    // Bottle silhouette profile (y from -1.2 to +1.25)
    const points = [
        new THREE.Vector2(0.0, -1.18),
        new THREE.Vector2(0.58, -1.18),
        new THREE.Vector2(0.66, -1.11),
        new THREE.Vector2(0.67, -1.04),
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
    const tintedGlass = accentColor.clone().lerp(new THREE.Color('#0f172a'), 0.08);
    const bodyMat = new THREE.MeshPhysicalMaterial({
        color: tintedGlass,
        roughness: 0.16,
        metalness: 0.05,
        clearcoat: 0.75,
        clearcoatRoughness: 0.14,
    });
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    group.add(bodyMesh);

    // Metallic / matte screw cap
    const capGeo = new THREE.CylinderGeometry(0.265, 0.275, 0.34, 48);
    const capMat = new THREE.MeshStandardMaterial({
        color: '#0f172a',
        roughness: 0.28,
        metalness: 0.45,
    });
    const capMesh = new THREE.Mesh(capGeo, capMat);
    capMesh.position.y = 1.2;
    capMesh.castShadow = true;
    group.add(capMesh);

    // Subtle metallic collar ring
    const ringGeo = new THREE.TorusGeometry(0.255, 0.022, 16, 48);
    const ringMat = new THREE.MeshStandardMaterial({
        color: '#93c5fd',
        roughness: 0.22,
        metalness: 0.72,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI / 2;
    ringMesh.position.y = 1.03;
    group.add(ringMesh);

    // Wrap-around label sleeve centered on cylindrical body (u=0.5 faces +Z after rotateY(PI))
    const labelRadius = 0.678;
    const labelHeight = 1.38;
    const labelGeo = new THREE.CylinderGeometry(labelRadius, labelRadius, labelHeight, 64, 1, true);
    labelGeo.rotateY(Math.PI);

    const wrapTexture = buildBottleWrapTexture(artworkTexture, accentColor);
    if (wrapTexture !== artworkTexture) {
        artworkTexture.dispose();
    }

    const labelMat = new THREE.MeshStandardMaterial({
        map: wrapTexture,
        roughness: 0.28,
        metalness: 0.04,
        side: THREE.FrontSide,
    });
    const labelMesh = new THREE.Mesh(labelGeo, labelMat);
    labelMesh.position.y = -0.32;
    labelMesh.castShadow = true;
    group.add(labelMesh);

    return group;
}

/**
 * Composite the 2D packaging artwork at its natural aspect ratio onto a cylindrical
 * wrap-around label texture so typography is never stretched around the bottle.
 *
 * @param {THREE.Texture} artworkTexture
 * @param {THREE.Color} accentColor
 * @returns {THREE.Texture}
 */
function buildBottleWrapTexture(artworkTexture, accentColor) {
    const img = artworkTexture?.image;
    if (!img || !img.width || !img.height) {
        return artworkTexture;
    }

    const wrapW = 2048;
    const wrapH = 660;
    const canvas = document.createElement('canvas');
    canvas.width = wrapW;
    canvas.height = wrapH;
    const ctx = canvas.getContext('2d');

    const baseHex = `#${accentColor.getHexString()}`;
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, wrapW, wrapH);

    // Subtle metallic trim bands top & bottom
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.fillRect(0, 0, wrapW, 12);
    ctx.fillRect(0, wrapH - 12, wrapW, 12);

    // Preserve natural aspect ratio for the front label (centered at u = 0.5)
    const artAspect = img.width / img.height;
    const drawH = wrapH - 32;
    const drawW = Math.min(wrapW * 0.44, drawH * artAspect);
    const frontX = (wrapW - drawW) / 2;
    ctx.drawImage(img, frontX, 16, drawW, drawH);

    // Subtle secondary label echo on the back face (u = 0 / 1)
    const backScale = 0.82;
    const backW = drawW * backScale;
    const backH = drawH * backScale;
    const backY = (wrapH - backH) / 2;
    ctx.save();
    ctx.globalAlpha = 0.35;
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
 * Create a realistic flexible gusseted standing pouch ('Standing Pouch')
 * with plump lower gusset tapering toward a heat-sealed top zip strip.
 *
 * @param {THREE.Texture} artworkTexture
 * @param {THREE.Color} accentColor
 * @returns {THREE.Group}
 */
export function createStandingPouchMesh(artworkTexture, accentColor) {
    const group = new THREE.Group();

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

        // Normalized horizontal [-1..1] and vertical [0 (bottom) .. 1 (top)]
        const nx = x / (width * 0.5);
        const ny = (y + height * 0.5) / height;

        // Pouch widens slightly near bottom gusset and tapers gently at top heat seal
        const widthTaper = 1.0 - 0.055 * ny + 0.04 * Math.sin(ny * Math.PI);
        pos.setX(i, x * widthTaper);

        // Depth profile: flat sealed bottom edge -> plump lower belly -> flat heat-sealed top
        let halfDepth;
        if (ny > 0.88) {
            halfDepth = 0.025;
        } else if (ny < 0.06) {
            halfDepth = 0.22 + (ny / 0.06) * 0.14;
        } else {
            const bodyT = (ny - 0.06) / 0.82;
            halfDepth = 0.36 * Math.sin((1 - bodyT * 0.88) * (Math.PI * 0.5)) + 0.03;
        }

        // Pillow curvature across X with pinched side heat-seals near |nx| -> 1
        const edgePinch = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(nx), 2.8)), 0.55);
        const finalZ = z * (0.04 + halfDepth * 2.0 * edgePinch);
        pos.setZ(i, finalZ);
    }

    geo.computeVertexNormals();

    const artworkMat = new THREE.MeshPhysicalMaterial({
        map: artworkTexture,
        roughness: 0.32,
        metalness: 0.05,
        clearcoat: 0.35,
        clearcoatRoughness: 0.25,
    });

    const sealMat = new THREE.MeshStandardMaterial({
        color: accentColor.clone().lerp(new THREE.Color('#0f172a'), 0.08),
        roughness: 0.42,
        metalness: 0.15,
    });

    const pouchMesh = new THREE.Mesh(geo, [
        sealMat,
        sealMat,
        sealMat,
        sealMat,
        artworkMat,
        artworkMat,
    ]);
    pouchMesh.castShadow = true;
    pouchMesh.receiveShadow = true;
    group.add(pouchMesh);

    // Subtle zip-lock groove bar near top seal
    const zipGeo = new THREE.BoxGeometry(width * 0.9, 0.028, 0.07);
    const zipMat = new THREE.MeshStandardMaterial({
        color: accentColor.clone().lerp(new THREE.Color('#ffffff'), 0.35),
        roughness: 0.25,
        metalness: 0.2,
    });
    const zipBar = new THREE.Mesh(zipGeo, zipMat);
    zipBar.position.y = height * 0.5 - 0.24;
    group.add(zipBar);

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
