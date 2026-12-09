<?php

namespace App\Http\Controllers;

use Illuminate\Contracts\View\View;
use Illuminate\Http\Request;

class StudioController extends Controller
{
    /**
     * Render the guest-mode Ruang Produk 3D packaging and visual analysis workspace.
     */
    public function __invoke(Request $request): View
    {
        $packagingShapes = [
            [
                'value' => 'box',
                'label' => 'Kotak Kemasan',
                'description' => 'Dus lipat ritel & kemasan kopi',
                'icon' => 'package',
            ],
            [
                'value' => 'bottle',
                'label' => 'Botol',
                'description' => 'Botol minuman & sirup silinder',
                'icon' => 'milk',
            ],
            [
                'value' => 'pouch',
                'label' => 'Standing Pouch',
                'description' => 'Kemasan fleksibel berdiri ber-zip',
                'icon' => 'shopping-bag',
            ],
            [
                'value' => 'can',
                'label' => 'Kaleng Minuman',
                'description' => 'Kaleng kopi siap minum & soda',
                'icon' => 'cup-soda',
            ],
            [
                'value' => 'jar',
                'label' => 'Toples / Jar',
                'description' => 'Toples madu, sambal & camilan',
                'icon' => 'archive',
            ],
            [
                'value' => 'pump',
                'label' => 'Botol Pump',
                'description' => 'Botol skincare, sabun & serum',
                'icon' => 'spray-can',
            ],
        ];

        $lightingModes = [
            [
                'value' => 'studio',
                'label' => 'Studio',
            ],
            [
                'value' => 'minimarket',
                'label' => 'Minimarket LED',
            ],
            [
                'value' => 'boutique',
                'label' => 'Butik Hangat',
            ],
        ];

        $backgroundTemplates = [
            [
                'value' => 'product',
                'label' => 'Sesuai Produk',
                'dot' => 'linear-gradient(135deg, #2563eb, #38bdf8)',
            ],
            [
                'value' => 'transparent',
                'label' => 'Transparan',
                'dot' => 'repeating-conic-gradient(#cbd5e1 0% 25%, #ffffff 0% 50%) 50% / 8px 8px',
            ],
            [
                'value' => 'studio-grid',
                'label' => 'Grid Studio',
                'dot' => '#eff6ff',
            ],
            [
                'value' => 'blue-gradient',
                'label' => 'Gradien Biru',
                'dot' => 'linear-gradient(135deg, #1d4ed8, #93c5fd)',
            ],
            [
                'value' => 'boutique-warm',
                'label' => 'Podium Hangat',
                'dot' => 'linear-gradient(135deg, #fef3c7, #f59e0b)',
            ],
        ];

        return view('studio', [
            'packagingShapes' => $packagingShapes,
            'lightingModes' => $lightingModes,
            'backgroundTemplates' => $backgroundTemplates,
            'maxProductNameLength' => 100,
            'maxUploadMegabytes' => 5,
        ]);
    }
}
