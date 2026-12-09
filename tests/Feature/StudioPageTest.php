<?php

it('renders the RuangProduk landing page on the root route with clear explanation and studio link', function () {
    $response = $this->get(route('home'));

    $response->assertOk()
        ->assertViewIs('landing')
        ->assertSee('RuangProduk')
        ->assertSee('Bentuk 3D Nyata')
        ->assertSee('Mulai Simulasi di Studio')
        ->assertSee('Buka Studio 3D')
        ->assertSee(route('studio'))
        ->assertSee('Cara Menggunakan dalam 3 Langkah Mudah')
        ->assertSee('favicon.svg')
        ->assertDontSee('Keamanan Desain')
        ->assertDontSee('Log in')
        ->assertDontSee('Register');
});

it('renders the RuangProduk 3D studio workspace on /studio without requiring authentication', function () {
    $response = $this->get(route('studio'));

    $response->assertOk()
        ->assertViewIs('studio')
        ->assertSee('Ruang Produk')
        ->assertSee('favicon.svg')
        ->assertSee('rp-logo-grad')
        ->assertSee('Beranda')
        ->assertDontSee('Log in')
        ->assertDontSee('Register');
});

it('displays all six 3D packaging templates, presets, and studio actions', function () {
    $response = $this->get('/studio');

    $response->assertOk()
        ->assertSee('Kotak Kemasan')
        ->assertSee('Botol')
        ->assertSee('Standing Pouch')
        ->assertSee('Kaleng Minuman')
        ->assertSee('Toples / Jar')
        ->assertSee('Botol Pump')
        ->assertSee('Gunakan Preset Kemasan 1')
        ->assertSee('Gunakan Preset Kemasan 2')
        ->assertSee('Simpan Model Produk')
        ->assertSee('Reset Data Demo');
});

it('includes detailed part color customization, surface finishes, background templates, and image downloads', function () {
    $response = $this->get('/studio');

    $response->assertOk()
        ->assertSee('theme-toggle-btn')
        ->assertSee('download-png-btn')
        ->assertSee('download-jpg-btn')
        ->assertSee('Unduh PNG')
        ->assertSee('Unduh JPG')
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
    $response = $this->get('/studio');

    $response->assertOk()
        ->assertViewHas('maxProductNameLength', 100)
        ->assertViewHas('maxUploadMegabytes', 5)
        ->assertSee('maxlength="100"', false)
        ->assertSee('accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"', false);
});

it('sends strict anti-crawling and security headers on both landing and studio routes', function () {
    foreach ([route('home'), route('studio')] as $url) {
        $response = $this->get($url);

        $response->assertOk()
            ->assertHeader('X-Robots-Tag', 'noindex, nofollow, noarchive, nosnippet, noimageindex')
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('X-Frame-Options', 'DENY')
            ->assertHeader('Referrer-Policy', 'no-referrer')
            ->assertHeader('X-Permitted-Cross-Domain-Policies', 'none')
            ->assertSee('<meta name="robots" content="noindex, nofollow, noarchive, nosnippet, noimageindex">', false);

        expect($response->headers->get('Content-Security-Policy'))
            ->toContain("object-src 'none'")
            ->toContain("frame-ancestors 'none'")
            ->toContain("'nonce-")
            ->not->toContain("script-src 'self' 'unsafe-inline'");
    }
});
