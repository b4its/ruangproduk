<section class="grid grid-cols-1 gap-5 lg:grid-cols-12">
    {{-- Left Card: Skor Kontras Luminansi (0-100) --}}
    <div class="flex flex-col justify-between rounded-2xl border border-blue-200/80 bg-white p-5 shadow-sm shadow-blue-950/5 transition-colors duration-200 lg:col-span-5 dark:border-blue-900/60 dark:bg-[#0d182e]">
        <div>
            <div class="mb-4 flex items-center justify-between gap-2">
                <div class="flex items-center gap-2.5">
                    <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-sky-400">
                        <i data-lucide="scan-eye" class="h-4 w-4" aria-hidden="true"></i>
                    </div>
                    <div>
                        <h3 class="text-sm font-bold text-slate-900 dark:text-white">Skor Kontras Visual</h3>
                        <p class="text-[11px] text-slate-500 dark:text-slate-400">Evaluasi luminansi &amp; keterbacaan kemasan</p>
                    </div>
                </div>
                <span id="contrast-tier-badge" class="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600 dark:bg-blue-950 dark:text-slate-300">
                    Menunggu Render
                </span>
            </div>

            <div class="mb-5 flex items-center gap-4 rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/90 to-sky-50/70 p-4 dark:border-blue-900/60 dark:from-[#091224] dark:to-blue-950/40">
                <div class="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-md shadow-blue-600/25 dark:bg-blue-500">
                    <div class="text-center">
                        <span id="contrast-score-value" class="block text-3xl font-extrabold leading-none tracking-tight">--</span>
                        <span class="mt-0.5 block text-[10px] font-semibold uppercase tracking-wider text-blue-100">/ 100</span>
                    </div>
                </div>
                <div class="min-w-0 flex-1">
                    <p class="text-xs font-bold text-slate-900 dark:text-white">Indeks Daya Tarik Visual</p>
                    <p id="contrast-summary-text" class="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        Jalankan "Render 3D &amp; Analisis Visual" untuk menghitung skor kontras desain Anda.
                    </p>
                </div>
            </div>

            {{-- Sub-metric bars --}}
            <div class="space-y-3">
                <div>
                    <div class="mb-1 flex items-center justify-between text-xs">
                        <span class="font-medium text-slate-600 dark:text-slate-300">Rentang Luminansi</span>
                        <span id="metric-dynamic-range-label" class="font-bold text-slate-900 dark:text-white">0%</span>
                    </div>
                    <div class="h-2 w-full overflow-hidden rounded-full bg-blue-100 dark:bg-blue-950">
                        <div id="metric-dynamic-range-bar" class="h-full rounded-full bg-blue-600 transition-all duration-500 dark:bg-sky-400" style="width: 0%"></div>
                    </div>
                </div>

                <div>
                    <div class="mb-1 flex items-center justify-between text-xs">
                        <span class="font-medium text-slate-600 dark:text-slate-300">Ketajaman Tipografi &amp; Tepi</span>
                        <span id="metric-typography-label" class="font-bold text-slate-900 dark:text-white">0%</span>
                    </div>
                    <div class="h-2 w-full overflow-hidden rounded-full bg-blue-100 dark:bg-blue-950">
                        <div id="metric-typography-bar" class="h-full rounded-full bg-sky-500 transition-all duration-500 dark:bg-blue-400" style="width: 0%"></div>
                    </div>
                </div>

                <div>
                    <div class="mb-1 flex items-center justify-between text-xs">
                        <span class="font-medium text-slate-600 dark:text-slate-300">Daya Tarik Titik Fokus</span>
                        <span id="metric-focal-pop-label" class="font-bold text-slate-900 dark:text-white">0%</span>
                    </div>
                    <div class="h-2 w-full overflow-hidden rounded-full bg-blue-100 dark:bg-blue-950">
                        <div id="metric-focal-pop-bar" class="h-full rounded-full bg-indigo-500 transition-all duration-500 dark:bg-cyan-400" style="width: 0%"></div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    {{-- Right Card: Overlay Heatmap Perhatian Mata --}}
    <div class="rounded-2xl border border-blue-200/80 bg-white p-5 shadow-sm shadow-blue-950/5 transition-colors duration-200 lg:col-span-7 dark:border-blue-900/60 dark:bg-[#0d182e]">
        <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-2.5">
                <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-sky-400">
                    <i data-lucide="flame" class="h-4 w-4" aria-hidden="true"></i>
                </div>
                <div>
                    <h3 class="text-sm font-bold text-slate-900 dark:text-white">Visual Saliency Heatmap</h3>
                    <p class="text-[11px] text-slate-500 dark:text-slate-400">Prediksi titik fokus perhatian mata pada label 2D</p>
                </div>
            </div>

            <button
                id="heatmap-toggle-btn"
                type="button"
                aria-pressed="true"
                class="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100 dark:border-blue-800 dark:bg-blue-950/70 dark:text-sky-300 dark:hover:bg-blue-950"
            >
                <i data-lucide="eye" class="h-3.5 w-3.5" aria-hidden="true"></i>
                <span id="heatmap-toggle-text">Overlay Heatmap Aktif</span>
            </button>
        </div>

        <div class="grid grid-cols-1 items-center gap-4 sm:grid-cols-12">
            {{-- 2D + Heatmap Layered Stage --}}
            <div class="sm:col-span-7">
                <div id="saliency-preview-stage" class="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-xl border border-blue-200/80 bg-slate-100 dark:border-blue-900/60 dark:bg-[#091224]">
                    <div id="heatmap-empty-state" class="flex flex-col items-center gap-2 px-4 text-center">
                        <i data-lucide="image" class="h-7 w-7 text-blue-400 dark:text-blue-600" aria-hidden="true"></i>
                        <p class="text-xs font-medium text-slate-500 dark:text-slate-400">
                            Heatmap titik fokus akan muncul di sini setelah desain dirender.
                        </p>
                    </div>
                    <img
                        id="heatmap-base-img"
                        src=""
                        alt="Desain kemasan 2D"
                        class="hidden h-full w-full object-contain p-2"
                    >
                    <img
                        id="heatmap-overlay-img"
                        src=""
                        alt="Lapisan overlay heatmap perhatian mata"
                        class="pointer-events-none hidden absolute inset-0 h-full w-full object-contain p-2 transition-opacity duration-150"
                        style="opacity: 0.65;"
                    >
                </div>
            </div>

            {{-- Heatmap Controls & Color Scale --}}
            <div class="space-y-4 sm:col-span-5">
                <div class="rounded-xl border border-blue-100 bg-blue-50/60 p-3.5 dark:border-blue-900/60 dark:bg-[#091224]">
                    <div class="mb-2 flex items-center justify-between text-xs">
                        <label for="heatmap-opacity-slider" class="font-semibold text-slate-800 dark:text-slate-200">
                            Opasitas Heatmap
                        </label>
                        <span id="heatmap-opacity-value" class="rounded-md bg-blue-600 px-2 py-0.5 text-[11px] font-bold text-white dark:bg-sky-500 dark:text-slate-950">
                            65%
                        </span>
                    </div>
                    <input
                        id="heatmap-opacity-slider"
                        type="range"
                        min="0"
                        max="100"
                        value="65"
                        class="rp-range w-full cursor-pointer"
                    >
                </div>

                <div class="rounded-xl border border-blue-100 bg-blue-50/40 p-3.5 dark:border-blue-900/60 dark:bg-[#091224]">
                    <p class="mb-2 text-[11px] font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                        Skala Intensitas Perhatian
                    </p>
                    <div class="h-2.5 w-full rounded-full bg-gradient-to-r from-blue-600 via-cyan-400 via-yellow-400 to-red-500"></div>
                    <div class="mt-1.5 flex items-center justify-between text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                        <span>Rendah</span>
                        <span>Menengah</span>
                        <span>Fokus Utama</span>
                    </div>
                    <p class="mt-2.5 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                        Zona merah-kuning menandai area yang paling cepat menarik perhatian mata akibat kontras luminansi, warna, dan kepadatan tipografi.
                    </p>
                </div>
            </div>
        </div>
    </div>
</section>
