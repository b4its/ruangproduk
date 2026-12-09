<?php

it('renders the Ruang Produk guest workspace without requiring authentication', function () {
    $response = $this->get(route('home'));

    $response->assertOk()
        ->assertViewIs('studio')
        ->assertSee('Ruang Produk')
        ->assertSee('Mode Tamu Aktif')
        ->assertDontSee('Log in')
        ->assertDontSee('Register');
});

it('displays all three 3D packaging shapes, presets, and studio actions', function () {
    $response = $this->get('/');

    $response->assertOk()
        ->assertSee('Kotak Kemasan')
        ->assertSee('Botol')
        ->assertSee('Standing Pouch')
        ->assertSee('Gunakan Preset Kemasan 1')
        ->assertSee('Gunakan Preset Kemasan 2')
        ->assertSee('Render 3D & Analisis Visual')
        ->assertSee('Reset Data Demo');
});

it('includes light and dark theme switch, saliency heatmap, shelf blur, and local history key', function () {
    $response = $this->get('/');

    $response->assertOk()
        ->assertSee('theme-toggle-btn')
        ->assertSee('Mode Gelap')
        ->assertSee('Mode Terang')
        ->assertSee('Visual Saliency Heatmap')
        ->assertSee('Simulasi Etalase Rak Kompetitor')
        ->assertSee('Aktifkan Blur Pandangan')
        ->assertSee('Warna Dasar Model 3D')
        ->assertSee('Ikuti Gambar')
        ->assertSee('base-color-picker')
        ->assertSee('Template Latar Belakang')
        ->assertSee('Sesuai Produk')
        ->assertSee('Transparan')
        ->assertSee('Grid Studio')
        ->assertSee('Gradien Biru')
        ->assertSee('Podium Hangat')
        ->assertSee('shelfclash_3d_history');
});

it('enforces product name and upload boundary configuration in the studio view', function () {
    $response = $this->get('/');

    $response->assertOk()
        ->assertViewHas('maxProductNameLength', 100)
        ->assertViewHas('maxUploadMegabytes', 5)
        ->assertSee('maxlength="100"', false)
        ->assertSee('accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"', false);
});
