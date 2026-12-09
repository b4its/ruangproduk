@props([
    'packagingShapes' => [],
    'maxProductNameLength' => 100,
    'maxUploadMegabytes' => 5,
])

<aside class="space-y-5">
    <form id="studio-render-form" novalidate class="rounded-2xl border border-blue-200/80 bg-white p-5 shadow-sm shadow-blue-950/5 transition-colors duration-200 sm:p-6 dark:border-blue-900/60 dark:bg-[#0d182e]">
        <div class="mb-5 flex items-center justify-between gap-2 border-b border-blue-100 pb-4 dark:border-blue-900/60">
            <div class="flex items-center gap-2.5">
                <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-sky-400">
                    <i data-lucide="sliders-horizontal" class="h-4 w-4" aria-hidden="true"></i>
                </div>
                <div>
                    <h2 class="text-sm font-bold text-slate-900 dark:text-white">Konfigurasi Simulasi</h2>
                    <p class="text-xs text-slate-500 dark:text-slate-400">Siapkan nama produk, bentuk, dan desain 2D</p>
                </div>
            </div>
        </div>

        <div class="space-y-5">
            {{-- 1. Nama Produk --}}
            <div>
                <div class="mb-1.5 flex items-center justify-between gap-2">
                    <label for="product-name-input" class="text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                        Nama Produk
                    </label>
                    <span id="product-name-counter" class="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                        0/{{ $maxProductNameLength }}
                    </span>
                </div>
                <input
                    id="product-name-input"
                    name="product_name"
                    type="text"
                    maxlength="{{ $maxProductNameLength }}"
                    autocomplete="off"
                    placeholder="Contoh: Kopi Liberika Samarinda"
                    class="w-full rounded-xl border border-blue-200 bg-blue-50/40 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-blue-800/80 dark:bg-[#091224] dark:text-white dark:placeholder-slate-500 dark:focus:border-sky-400 dark:focus:bg-[#091224] dark:focus:ring-sky-400/20"
                >
                <div
                    id="product-name-error"
                    role="alert"
                    aria-live="polite"
                    class="mt-2 hidden items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:border-red-900/70 dark:bg-red-950/60 dark:text-red-300"
                >
                    <i data-lucide="alert-circle" class="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true"></i>
                    <span id="product-name-error-text"></span>
                </div>
            </div>

            {{-- 2. Bentuk Kemasan 3D --}}
            <fieldset>
                <legend class="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                    Bentuk Kemasan 3D
                </legend>
                <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
                    @foreach ($packagingShapes as $index => $shape)
                        <label class="group relative cursor-pointer">
                            <input
                                type="radio"
                                name="packaging_shape"
                                value="{{ $shape['value'] }}"
                                class="peer sr-only"
                                @checked($index === 0)
                            >
                            <span class="flex h-full flex-col justify-between gap-1.5 rounded-xl border border-blue-200/90 bg-slate-50/70 p-3 transition peer-checked:border-blue-600 peer-checked:bg-blue-50 peer-checked:ring-2 peer-checked:ring-blue-500/25 hover:border-blue-400 dark:border-blue-900/70 dark:bg-[#091224] dark:peer-checked:border-sky-400 dark:peer-checked:bg-blue-950/70 dark:peer-checked:ring-sky-400/25 dark:hover:border-blue-700">
                                <span class="flex items-center justify-between">
                                    <span class="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-blue-600 shadow-2xs dark:bg-blue-950 dark:text-sky-400">
                                        <i data-lucide="{{ $shape['icon'] }}" class="h-4 w-4" aria-hidden="true"></i>
                                    </span>
                                    <span class="h-2 w-2 rounded-full bg-blue-200 transition group-has-[:checked]:bg-blue-600 dark:bg-blue-900 dark:group-has-[:checked]:bg-sky-400"></span>
                                </span>
                                <span class="text-xs font-bold text-slate-900 dark:text-white">{{ $shape['label'] }}</span>
                                <span class="text-[11px] leading-snug text-slate-500 dark:text-slate-400">{{ $shape['description'] }}</span>
                            </span>
                        </label>
                    @endforeach
                </div>
            </fieldset>

            {{-- 2b. Warna Dasar Model 3D --}}
            <div class="rounded-xl border border-blue-200/80 bg-blue-50/40 p-3.5 dark:border-blue-900/70 dark:bg-[#091224]">
                <div class="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                    <div class="flex items-center gap-1.5">
                        <i data-lucide="palette" class="h-3.5 w-3.5 text-blue-600 dark:text-sky-400" aria-hidden="true"></i>
                        <span class="text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                            Warna Dasar Model 3D
                        </span>
                    </div>
                    <span id="base-color-hex-label" class="rounded-md bg-blue-100 px-2 py-0.5 font-mono text-[11px] font-bold text-blue-800 dark:bg-blue-950 dark:text-sky-300">
                        Auto
                    </span>
                </div>

                <div class="flex flex-wrap items-center gap-2">
                    <button
                        id="base-color-auto-btn"
                        type="button"
                        aria-pressed="true"
                        class="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-blue-600 bg-blue-600 px-2.5 py-1.5 text-[11px] font-bold text-white shadow-2xs transition hover:bg-blue-700 dark:border-sky-400 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
                    >
                        <i data-lucide="sparkles" class="h-3 w-3" aria-hidden="true"></i>
                        <span>Ikuti Gambar</span>
                    </button>

                    <div class="flex items-center gap-1.5" role="group" aria-label="Pilihan warna dasar model 3D">
                        @foreach ([
                            ['hex' => '#2563eb', 'label' => 'Biru Royal'],
                            ['hex' => '#0f172a', 'label' => 'Navy Gelap'],
                            ['hex' => '#f8fafc', 'label' => 'Putih Bersih'],
                            ['hex' => '#b45309', 'label' => 'Kraft Cokelat'],
                            ['hex' => '#059669', 'label' => 'Hijau Zamrud'],
                            ['hex' => '#991b1b', 'label' => 'Merah Marun'],
                        ] as $swatch)
                            <button
                                type="button"
                                data-base-color="{{ $swatch['hex'] }}"
                                title="{{ $swatch['label'] }}"
                                aria-label="Warna dasar {{ $swatch['label'] }}"
                                class="base-color-swatch h-6 w-6 cursor-pointer rounded-full border border-slate-300 shadow-2xs transition hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-600"
                                style="background-color: {{ $swatch['hex'] }};"
                            ></button>
                        @endforeach
                    </div>

                    <label
                        for="base-color-picker"
                        title="Pilih warna dasar kustom"
                        class="ml-auto inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-blue-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 transition hover:border-blue-400 dark:border-blue-800 dark:bg-[#0d182e] dark:text-slate-200 dark:hover:border-sky-400"
                    >
                        <input
                            id="base-color-picker"
                            type="color"
                            value="#2563eb"
                            aria-label="Pemilih warna dasar kustom"
                            class="h-4 w-4 cursor-pointer rounded border-0 bg-transparent p-0"
                        >
                        <span>Kustom</span>
                    </label>
                </div>
            </div>

            {{-- 3. Preset Desain Kemasan Demo --}}
            <div>
                <div class="mb-2 flex items-center justify-between gap-2">
                    <span class="text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                        Desain Preset Demo UMKM
                    </span>
                    <span class="text-[11px] font-medium text-blue-600 dark:text-sky-400">Siap Coba</span>
                </div>
                <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <button
                        id="preset-1-btn"
                        type="button"
                        data-preset="preset-1"
                        class="flex cursor-pointer items-center gap-2.5 rounded-xl border border-blue-200 bg-blue-50/70 px-3 py-2.5 text-left transition hover:border-blue-500 hover:bg-blue-100/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-blue-800/80 dark:bg-blue-950/40 dark:hover:border-sky-400 dark:hover:bg-blue-950/80"
                    >
                        <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white dark:bg-blue-500">
                            <i data-lucide="image" class="h-4 w-4" aria-hidden="true"></i>
                        </span>
                        <span class="min-w-0">
                            <span class="block text-xs font-bold text-slate-900 dark:text-white">Gunakan Preset Kemasan 1</span>
                            <span class="block truncate text-[11px] text-slate-500 dark:text-slate-400">Kopi Liberika Biru</span>
                        </span>
                    </button>

                    <button
                        id="preset-2-btn"
                        type="button"
                        data-preset="preset-2"
                        class="flex cursor-pointer items-center gap-2.5 rounded-xl border border-blue-200 bg-blue-50/70 px-3 py-2.5 text-left transition hover:border-blue-500 hover:bg-blue-100/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-blue-800/80 dark:bg-blue-950/40 dark:hover:border-sky-400 dark:hover:bg-blue-950/80"
                    >
                        <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-600 text-white dark:bg-sky-500">
                            <i data-lucide="image" class="h-4 w-4" aria-hidden="true"></i>
                        </span>
                        <span class="min-w-0">
                            <span class="block text-xs font-bold text-slate-900 dark:text-white">Gunakan Preset Kemasan 2</span>
                            <span class="block truncate text-[11px] text-slate-500 dark:text-slate-400">Herbal Telang Madu</span>
                        </span>
                    </button>
                </div>
            </div>

            {{-- 4. Unggah Desain 2D (Magic Bytes <= 5MB) --}}
            <div>
                <div class="mb-2 flex items-center justify-between gap-2">
                    <label for="design-file-input" class="text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                        Atau Unggah Desain 2D
                    </label>
                    <span class="text-[11px] font-medium text-slate-500 dark:text-slate-400">Maks. {{ $maxUploadMegabytes }} MB</span>
                </div>

                <label
                    id="file-dropzone"
                    for="design-file-input"
                    class="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-blue-300 bg-blue-50/35 px-4 py-5 text-center transition hover:border-blue-500 hover:bg-blue-50/80 dark:border-blue-800 dark:bg-[#091224] dark:hover:border-sky-400 dark:hover:bg-blue-950/40"
                >
                    <span class="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-sky-400">
                        <i data-lucide="upload" class="h-5 w-5" aria-hidden="true"></i>
                    </span>
                    <span class="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        Klik untuk memilih atau seret gambar ke sini
                    </span>
                    <span class="text-[11px] text-slate-500 dark:text-slate-400">
                        PNG, JPG/JPEG, atau WEBP asli (validasi magic bytes)
                    </span>
                    <input
                        id="design-file-input"
                        name="design_file"
                        type="file"
                        accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                        class="sr-only"
                    >
                </label>

                {{-- Selected source pill --}}
                <div
                    id="selected-source-card"
                    class="mt-3 hidden items-center gap-3 rounded-xl border border-blue-200 bg-blue-50/70 p-2.5 dark:border-blue-800 dark:bg-blue-950/40"
                >
                    <img
                        id="selected-source-thumb"
                        src=""
                        alt="Pratinjau desain 2D terpilih"
                        class="h-12 w-10 shrink-0 rounded-lg border border-blue-200 object-cover dark:border-blue-800"
                    >
                    <div class="min-w-0 flex-1">
                        <p id="selected-source-name" class="truncate text-xs font-bold text-slate-900 dark:text-white"></p>
                        <p id="selected-source-meta" class="truncate text-[11px] text-blue-700 dark:text-sky-300"></p>
                    </div>
                    <span class="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                        <i data-lucide="check-circle-2" class="h-3.5 w-3.5" aria-hidden="true"></i>
                    </span>
                </div>

                {{-- File validation error --}}
                <div
                    id="file-upload-error"
                    role="alert"
                    aria-live="polite"
                    class="mt-2 hidden items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:border-red-900/70 dark:bg-red-950/60 dark:text-red-300"
                >
                    <i data-lucide="alert-circle" class="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true"></i>
                    <span id="file-upload-error-text"></span>
                </div>
            </div>

            {{-- 5. Submit CTA --}}
            <button
                id="render-studio-btn"
                type="submit"
                class="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-600 px-4 py-3 text-sm font-bold text-white shadow-md shadow-blue-600/25 transition hover:from-blue-700 hover:to-sky-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 active:scale-[0.99] dark:from-blue-500 dark:to-sky-500 dark:hover:from-blue-600 dark:hover:to-sky-600 dark:focus-visible:ring-offset-[#0d182e]"
            >
                <i data-lucide="sparkles" class="h-4 w-4" aria-hidden="true"></i>
                <span>Render 3D &amp; Analisis Visual</span>
            </button>
        </div>

        <div class="mt-4 flex items-start gap-2.5 rounded-xl border border-blue-100 bg-blue-50/60 p-3 text-[11px] leading-relaxed text-slate-600 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-slate-400">
            <i data-lucide="lock" class="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-sky-400" aria-hidden="true"></i>
            <span>
                Seluruh konversi tekstur 3D dan perhitungan skor kontras dijalankan 100% di memori browser Anda tanpa unggahan ke server eksternal.
            </span>
        </div>
    </form>
</aside>
