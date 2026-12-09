<?php

namespace App\Http\Controllers;

use Illuminate\Contracts\View\View;
use Illuminate\Http\Request;

class LandingController extends Controller
{
    /**
     * Render the RuangProduk public overview landing page.
     */
    public function __invoke(Request $request): View
    {
        $packagingCatalog = [
            ['name' => 'Kotak Kemasan', 'note' => 'Dus kopi, teh, camilan & oleh-oleh', 'icon' => 'package'],
            ['name' => 'Botol', 'note' => 'Minuman, sirup, saus & botol herbal', 'icon' => 'milk'],
            ['name' => 'Standing Pouch', 'note' => 'Kemasan berdiri ber-zip untuk UMKM', 'icon' => 'shopping-bag'],
            ['name' => 'Kaleng Minuman', 'note' => 'Kopi siap minum, soda & teh dingin', 'icon' => 'cup-soda'],
            ['name' => 'Toples / Jar', 'note' => 'Madu, sambal, selai & kue kering', 'icon' => 'archive'],
            ['name' => 'Botol Pump', 'note' => 'Skincare, sabun cair & produk perawatan', 'icon' => 'spray-can'],
        ];

        return view('landing', [
            'packagingCatalog' => $packagingCatalog,
        ]);
    }
}
