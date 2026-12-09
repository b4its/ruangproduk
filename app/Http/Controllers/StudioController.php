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
                'description' => 'Dus lipat ritel & kemasan kopi/snack',
                'icon' => 'package',
            ],
            [
                'value' => 'bottle',
                'label' => 'Botol',
                'description' => 'Label silinder minuman & skincare',
                'icon' => 'milk',
            ],
            [
                'value' => 'pouch',
                'label' => 'Standing Pouch',
                'description' => 'Kemasan fleksibel berdiri ber-zip',
                'icon' => 'shopping-bag',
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

        return view('studio', [
            'packagingShapes' => $packagingShapes,
            'lightingModes' => $lightingModes,
            'maxProductNameLength' => 100,
            'maxUploadMegabytes' => 5,
        ]);
    }
}
