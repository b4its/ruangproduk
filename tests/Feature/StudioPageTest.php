<?php

it('renders the Ruang Produk guest workspace without requiring authentication', function () {
    $response = $this->get(route('home'));

    $response->assertOk()
        ->assertViewIs('studio')
        ->assertSee('Ruang Produk')
        ->assertSee('favicon.svg')
        ->assertSee('rp-logo-grad')
        ->assertDontSee('Mode Tamu Aktif')
        ->assertDontSee('Validasi Magic Bytes')
        ->assertDontSee('Log in')
        ->assertDontSee('Register');
});

it('displays all six 3D packaging templates, presets, and studio actions', function () {
    $response = $this->get('/');

    $response->assertOk()
        ->assertSee('Kotak Kemasan')
        ->assertSee('Botol')
        ->assertSee('Standing Pouch')
        ->assertSee('Kaleng Minuman')
        ->assertSee('Toples / Jar')
        ->assertSee('Botol Pump')
        ->assertSee('Gunakan Preset Kemasan 1')
        ->assertSee('Gunakan Preset Kemasan 2')
        ->assertSee('Render 3D & Analisis Visual')
        ->assertSee('Reset Data Demo')
        ->assertSee('download-png-btn')
        ->assertSee('download-jpg-btn')
        ->assertSee('Unduh PNG')
        ->assertSee('Unduh JPG');
});

it('includes detailed part color customization, surface finishes, background templates, and removes saliency heatmap', function () {
    $response = $this->get('/');

    $response->assertOk()
        ->assertSee('theme-toggle-btn')
        ->assertSee('Kustomisasi Warna & Material Detail Produk')
        ->assertSee('Bodi / Permukaan Utama')
        ->assertSee('Bagian Atas / Tutup')
        ->assertSee('Samping / Cincin Leher')
        ->assertSee('Bagian Bawah / Dasar')
        ->assertSee('Finishing Material Permukaan')
        ->assertSee('Template Latar Belakang')
        ->assertSee('Mode Pratinjau')
        ->assertSee('Pratinjau Konfigurasi (Real-Time)')
        ->assertSee('Pratinjau Resmi / Riwayat')
        ->assertSee('Sesuai Produk')
        ->assertSee('Transparan')
        ->assertSee('shelfclash_3d_history')
        ->assertDontSee('Skor Kontras Visual')
        ->assertDontSee('Visual Saliency Heatmap');
});

it('enforces product name and upload boundary configuration in the studio view', function () {
    $response = $this->get('/');

    $response->assertOk()
        ->assertViewHas('maxProductNameLength', 100)
        ->assertViewHas('maxUploadMegabytes', 5)
        ->assertSee('maxlength="100"', false)
        ->assertSee('accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"', false);
});

it('sends strict anti-crawling and security headers on the studio response', function () {
    $response = $this->get('/');

    $response->assertOk()
        ->assertHeader('X-Robots-Tag', 'noindex, nofollow, noarchive, nosnippet, noimageindex')
        ->assertHeader('X-Content-Type-Options', 'nosniff')
        ->assertHeader('X-Frame-Options', 'DENY')
        ->assertHeader('Referrer-Policy', 'no-referrer')
        ->assertHeader('X-Permitted-Cross-Domain-Policies', 'none')
        ->assertSee('<meta name="robots" content="noindex, nofollow, noarchive, nosnippet, noimageindex">', false);

    $csp = (string) $response->headers->get('Content-Security-Policy');
    expect($csp)
        ->toContain("object-src 'none'")
        ->toContain("frame-ancestors 'none'")
        ->toContain("script-src 'self' 'nonce-")
        ->not->toContain("script-src 'self' 'unsafe-inline'");

    preg_match("/'nonce-([^']+)'/", $csp, $matches);
    expect($matches[1] ?? null)->not->toBeEmpty();
    $response->assertSee('nonce="'.$matches[1].'"', false);
});
