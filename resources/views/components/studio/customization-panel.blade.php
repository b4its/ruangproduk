<section class="futuristic-card rounded-2xl border border-blue-200/80 p-4 transition-colors duration-200 sm:p-5 dark:border-sky-500/25">
    <div class="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-blue-100 pb-4 dark:border-blue-900/60">
        <div class="flex items-center gap-2.5">
            <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#0052FF] to-[#00C2FF] text-white shadow-xs shadow-blue-600/25">
                <i data-lucide="palette" class="h-4 w-4" aria-hidden="true"></i>
            </div>
            <div>
                <h3 class="text-sm font-bold text-slate-900 dark:text-white">Kustomisasi Warna &amp; Material Detail Produk</h3>
                <p class="text-xs text-slate-500 dark:text-slate-400">
                    Atur warna setiap bagian model 3D (bodi, tutup atas, cincin/samping, dan dasar) serta finishing permukaan
                </p>
            </div>
        </div>

        <button
            id="detail-auto-colors-btn"
            type="button"
            aria-pressed="true"
            class="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-blue-600 bg-blue-600 px-3 py-1.5 text-xs font-bold text-white shadow-2xs transition hover:bg-blue-700 dark:border-sky-400 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
        >
            <i data-lucide="sparkles" class="h-3.5 w-3.5" aria-hidden="true"></i>
            <span>Ikuti Warna Gambar</span>
        </button>
    </div>

    {{-- Quick Theme Palettes --}}
    <div class="mb-4 flex flex-wrap items-center gap-2">
        <span class="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Tema Cepat:
        </span>
        @foreach ([
            ['id' => 'blue-ekraf', 'label' => 'Biru Ekraf', 'body' => '#2563eb', 'top' => '#0f172a', 'side' => '#38bdf8', 'bottom' => '#1e3a8a', 'finish' => 'satin'],
            ['id' => 'obsidian-gold', 'label' => 'Hitam & Emas', 'body' => '#111827', 'top' => '#d97706', 'side' => '#f59e0b', 'bottom' => '#030712', 'finish' => 'metallic'],
            ['id' => 'minimal-white', 'label' => 'Putih Minimalis', 'body' => '#f8fafc', 'top' => '#334155', 'side' => '#cbd5e1', 'bottom' => '#e2e8f0', 'finish' => 'matte'],
            ['id' => 'kraft-natural', 'label' => 'Kraft Natural', 'body' => '#b45309', 'top' => '#451a03', 'side' => '#d97706', 'bottom' => '#78350f', 'finish' => 'matte'],
            ['id' => 'emerald-glass', 'label' => 'Zamrud Kilap', 'body' => '#059669', 'top' => '#064e3b', 'side' => '#34d399', 'bottom' => '#022c22', 'finish' => 'glossy'],
        ] as $preset)
            <button
                type="button"
                data-color-preset="{{ $preset['id'] }}"
                data-body="{{ $preset['body'] }}"
                data-top="{{ $preset['top'] }}"
                data-side="{{ $preset['side'] }}"
                data-bottom="{{ $preset['bottom'] }}"
                data-finish="{{ $preset['finish'] }}"
                class="detail-theme-preset-btn inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50/60 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:border-blue-500 hover:bg-blue-100/70 dark:border-blue-900 dark:bg-[#091224] dark:text-slate-200 dark:hover:border-sky-400"
            >
                <span class="flex items-center -space-x-1" aria-hidden="true">
                    <span class="h-2.5 w-2.5 rounded-full border border-white dark:border-[#091224]" style="background-color: {{ $preset['body'] }};"></span>
                    <span class="h-2.5 w-2.5 rounded-full border border-white dark:border-[#091224]" style="background-color: {{ $preset['top'] }};"></span>
                    <span class="h-2.5 w-2.5 rounded-full border border-white dark:border-[#091224]" style="background-color: {{ $preset['side'] }};"></span>
                </span>
                <span>{{ $preset['label'] }}</span>
            </button>
        @endforeach
    </div>

    {{-- 4 Detailed Part Color Pickers --}}
    <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        @foreach ([
            ['id' => 'part-body-color', 'label' => 'Bodi / Permukaan Utama', 'hint' => 'Badan botol, kaleng, pouch', 'default' => '#2563eb'],
            ['id' => 'part-top-color', 'label' => 'Bagian Atas / Tutup', 'hint' => 'Tutup botol, pump, lid kaleng', 'default' => '#0f172a'],
            ['id' => 'part-side-color', 'label' => 'Samping / Cincin Leher', 'hint' => 'Sisi dus, collar, segel samping', 'default' => '#60a5fa'],
            ['id' => 'part-bottom-color', 'label' => 'Bagian Bawah / Dasar', 'hint' => 'Alas kemasan & dasar botol', 'default' => '#1e3a8a'],
        ] as $part)
            <div class="rounded-xl border border-blue-100 bg-blue-50/40 p-3 dark:border-blue-900/60 dark:bg-[#091224]">
                <div class="mb-2 flex items-center justify-between gap-2">
                    <label for="{{ $part['id'] }}" class="text-xs font-bold text-slate-800 dark:text-slate-200">
                        {{ $part['label'] }}
                    </label>
                    <span id="{{ $part['id'] }}-hex" class="rounded bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-blue-700 shadow-2xs dark:bg-blue-950 dark:text-sky-300">
                        {{ strtoupper($part['default']) }}
                    </span>
                </div>
                <div class="flex items-center gap-2.5">
                    <input
                        id="{{ $part['id'] }}"
                        type="color"
                        value="{{ $part['default'] }}"
                        class="part-color-input h-9 w-12 cursor-pointer rounded-lg border border-blue-200 bg-white p-0.5 dark:border-blue-800 dark:bg-[#0d182e]"
                    >
                    <span class="text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                        {{ $part['hint'] }}
                    </span>
                </div>
            </div>
        @endforeach
    </div>

    {{-- Surface Finish Selector --}}
    <div class="mt-4 flex flex-col gap-3 rounded-xl border border-blue-100 bg-blue-50/40 p-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-4 sm:py-3 dark:border-blue-900/60 dark:bg-[#091224]">
        <div>
            <p class="text-xs font-bold text-slate-800 dark:text-slate-200">Finishing Material Permukaan</p>
            <p class="text-[11px] text-slate-500 dark:text-slate-400">Atur efek pantulan cahaya pada bodi &amp; tutup model 3D</p>
        </div>

        <div class="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap sm:items-center" role="group" aria-label="Finishing material permukaan">
            @foreach ([
                ['value' => 'matte', 'label' => 'Matte / Doff'],
                ['value' => 'satin', 'label' => 'Satin'],
                ['value' => 'glossy', 'label' => 'Glossy / Kilap'],
                ['value' => 'metallic', 'label' => 'Metalik'],
            ] as $finish)
                <button
                    type="button"
                    data-material-finish="{{ $finish['value'] }}"
                    aria-pressed="{{ $finish['value'] === 'satin' ? 'true' : 'false' }}"
                    class="material-finish-btn cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold transition {{ $finish['value'] === 'satin' ? 'border-blue-600 bg-blue-600 text-white shadow-2xs dark:border-sky-400 dark:bg-sky-500 dark:text-slate-950' : 'border-blue-200 bg-white text-slate-700 hover:border-blue-400 dark:border-blue-900 dark:bg-[#0d182e] dark:text-slate-200' }}"
                >
                    {{ $finish['label'] }}
                </button>
            @endforeach
        </div>
    </div>
</section>
