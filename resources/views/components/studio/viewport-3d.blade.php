@props([
    'lightingModes' => [],
    'backgroundTemplates' => [],
])

<section class="futuristic-card relative overflow-hidden rounded-2xl border border-blue-200/80 transition-colors duration-200 dark:border-sky-500/25">
    <div class="h-0.5 w-full bg-gradient-to-r from-[#0052FF] via-[#00C2FF] to-[#0052FF]" aria-hidden="true"></div>
    <div class="flex flex-col gap-3 border-b border-blue-100 px-4 py-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-5 sm:py-3.5 dark:border-blue-900/60">
        <div class="flex min-w-0 items-center gap-2.5">
            <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#0052FF] to-[#00C2FF] text-white shadow-xs shadow-blue-600/25">
                <i data-lucide="box" class="h-4 w-4" aria-hidden="true"></i>
            </div>
            <div class="min-w-0 flex-1">
                <div class="flex flex-wrap items-center gap-2">
                    <h2 id="viewport-product-title" class="truncate text-sm font-bold text-slate-900 dark:text-white">
                        Pratinjau Placeholder 3D
                    </h2>
                    <span id="viewport-shape-badge" class="shrink-0 rounded-full bg-blue-100 px-2.5 py-0.5 text-[11px] font-semibold text-blue-800 dark:bg-blue-950 dark:text-sky-300">
                        Mode Placeholder
                    </span>
                    <span id="viewport-preview-badge" class="shrink-0 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700 dark:border-sky-500/30 dark:bg-sky-950/60 dark:text-sky-300">
                        Menunggu Desain
                    </span>
                </div>
                <p id="viewport-status-subtitle" class="truncate text-xs text-slate-500 dark:text-slate-400">
                    Seret model 3D untuk memutar 360 derajat atau gulir untuk memperbesar
                </p>
            </div>
        </div>

        <div class="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {{-- Store lighting simulation --}}
            <div class="inline-flex max-w-full flex-wrap items-center rounded-xl border border-blue-200 bg-blue-50/70 p-0.5 dark:border-blue-900/70 dark:bg-[#091224]" role="group" aria-label="Simulasi pencahayaan toko">
                @foreach ($lightingModes as $index => $mode)
                    <button
                        type="button"
                        data-lighting-mode="{{ $mode['value'] }}"
                        aria-pressed="{{ $index === 0 ? 'true' : 'false' }}"
                        class="lighting-mode-btn cursor-pointer rounded-lg px-2 py-1 text-[11px] font-semibold transition sm:px-2.5 {{ $index === 0 ? 'bg-blue-600 text-white shadow-2xs dark:bg-blue-500' : 'text-slate-600 hover:text-blue-700 dark:text-slate-300 dark:hover:text-sky-300' }}"
                    >
                        {{ $mode['label'] }}
                    </button>
                @endforeach
            </div>

            <button
                id="toggle-autorotate-btn"
                type="button"
                aria-pressed="true"
                class="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-blue-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-50 dark:border-blue-800 dark:bg-[#091224] dark:text-sky-300 dark:hover:bg-blue-950/60"
            >
                <i data-lucide="refresh-cw" class="h-3.5 w-3.5" aria-hidden="true"></i>
                <span>Putar Otomatis</span>
            </button>

            <button
                id="reset-camera-btn"
                type="button"
                class="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-blue-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-blue-50 dark:border-blue-800 dark:bg-[#091224] dark:text-slate-200 dark:hover:bg-blue-950/60"
            >
                <i data-lucide="maximize-2" class="h-3.5 w-3.5" aria-hidden="true"></i>
                <span>Reset Sudut</span>
            </button>

            <div class="inline-flex items-center rounded-xl border border-blue-200 bg-white p-0.5 dark:border-blue-800 dark:bg-[#091224]" role="group" aria-label="Unduh gambar model 3D">
                <button
                    id="download-png-btn"
                    type="button"
                    class="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-blue-700 transition hover:bg-blue-50 dark:text-sky-300 dark:hover:bg-blue-950/60"
                    title="Unduh gambar model 3D dalam format PNG"
                >
                    <i data-lucide="download" class="h-3.5 w-3.5" aria-hidden="true"></i>
                    <span>Unduh PNG</span>
                </button>
                <span class="h-4 w-px bg-blue-100 dark:bg-blue-900" aria-hidden="true"></span>
                <button
                    id="download-jpg-btn"
                    type="button"
                    class="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:bg-blue-50 dark:text-slate-200 dark:hover:bg-blue-950/60"
                    title="Unduh gambar model 3D dalam format JPG"
                >
                    <i data-lucide="image-down" class="h-3.5 w-3.5" aria-hidden="true"></i>
                    <span>Unduh JPG</span>
                </button>
            </div>
        </div>
    </div>

    <div class="flex flex-col gap-2.5 border-b border-blue-100 bg-blue-50/40 px-4 py-2.5 sm:px-5 dark:border-blue-900/60 dark:bg-[#091224]/70">
        <div class="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <span class="text-[11px] font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400">
                Mode Pratinjau
            </span>
            <div class="grid grid-cols-2 gap-1.5 sm:inline-flex" role="group" aria-label="Pilih sumber pratinjau 3D">
                <button
                    id="preview-mode-live-btn"
                    type="button"
                    aria-pressed="true"
                    class="cursor-pointer rounded-lg border border-blue-600 bg-blue-600 px-2.5 py-1 text-[11px] font-semibold text-white shadow-2xs transition dark:border-sky-400 dark:bg-sky-500 dark:text-slate-950"
                >
                    Pratinjau Konfigurasi (Real-Time)
                </button>
                <button
                    id="preview-mode-official-btn"
                    type="button"
                    disabled
                    aria-pressed="false"
                    class="cursor-pointer rounded-lg border border-blue-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:border-blue-400 disabled:cursor-not-allowed disabled:opacity-45 dark:border-blue-900 dark:bg-[#0d182e] dark:text-slate-200"
                >
                    Pratinjau Resmi / Riwayat
                </button>
            </div>
        </div>

        <div class="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <span class="text-[11px] font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400">
                Template Latar Belakang
            </span>
            <div class="flex flex-wrap items-center gap-1.5" role="group" aria-label="Template latar belakang 3D">
                @foreach ($backgroundTemplates as $index => $tpl)
                    <button
                        type="button"
                        data-bg-template="{{ $tpl['value'] }}"
                        aria-pressed="{{ $index === 0 ? 'true' : 'false' }}"
                        class="bg-template-btn inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] font-semibold transition sm:px-2.5 {{ $index === 0 ? 'border-blue-600 bg-blue-600 text-white shadow-2xs dark:border-sky-400 dark:bg-sky-500 dark:text-slate-950' : 'border-blue-200 bg-white text-slate-700 hover:border-blue-400 hover:bg-blue-50 dark:border-blue-900 dark:bg-[#0d182e] dark:text-slate-200 dark:hover:border-sky-400' }}"
                    >
                        <span
                            class="h-3 w-3 shrink-0 rounded-full border border-slate-300/80 dark:border-slate-600"
                            style="background: {{ $tpl['dot'] }};"
                            aria-hidden="true"
                        ></span>
                        <span>{{ $tpl['label'] }}</span>
                    </button>
                @endforeach
            </div>
        </div>
    </div>

    <div id="viewport-stage" class="studio-viewport-grid relative h-[300px] w-full transition-colors duration-200 sm:h-[380px] lg:h-[430px]">
        <div id="three-viewport" class="h-full w-full cursor-grab active:cursor-grabbing"></div>

        {{-- Futuristic HUD corner brackets --}}
        <span class="pointer-events-none absolute top-2.5 left-2.5 h-3.5 w-3.5 rounded-tl border-t-2 border-l-2 border-blue-500/45 dark:border-sky-400/50" aria-hidden="true"></span>
        <span class="pointer-events-none absolute top-2.5 right-2.5 h-3.5 w-3.5 rounded-tr border-t-2 border-r-2 border-blue-500/45 dark:border-sky-400/50" aria-hidden="true"></span>
        <span class="pointer-events-none absolute bottom-2.5 left-2.5 h-3.5 w-3.5 rounded-bl border-b-2 border-l-2 border-blue-500/45 dark:border-sky-400/50" aria-hidden="true"></span>
        <span class="pointer-events-none absolute right-2.5 bottom-2.5 h-3.5 w-3.5 rounded-br border-r-2 border-b-2 border-blue-500/45 dark:border-sky-400/50" aria-hidden="true"></span>

        <div id="webgl-fallback-banner" class="hidden absolute inset-0 flex-col items-center justify-center gap-2 bg-blue-50/90 p-6 text-center dark:bg-[#091224]/90">
            <i data-lucide="alert-circle" class="h-7 w-7 text-blue-600 dark:text-sky-400" aria-hidden="true"></i>
            <p class="text-sm font-bold text-slate-900 dark:text-white">WebGL tidak aktif pada peramban ini</p>
            <p class="max-w-md text-xs text-slate-600 dark:text-slate-400">
                Kustomisasi warna bagian produk dan simulasi rak kompetitor tetap dapat digunakan sepenuhnya.
            </p>
        </div>

        <div class="pointer-events-none absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
            <span class="inline-flex items-center gap-1.5 rounded-full border border-blue-200/80 bg-white/85 px-3 py-1 text-[11px] font-medium text-slate-700 backdrop-blur-sm dark:border-blue-800/80 dark:bg-[#091224]/85 dark:text-slate-300">
                <i data-lucide="scan-eye" class="h-3.5 w-3.5 text-blue-600 dark:text-sky-400" aria-hidden="true"></i>
                <span>Drag: Putar 360° • Scroll/Pinch: Zoom</span>
            </span>
            <div class="flex items-center gap-2">
                <span id="viewport-bg-pill" class="inline-flex items-center gap-1.5 rounded-full border border-blue-200/80 bg-white/85 px-3 py-1 text-[11px] font-semibold text-slate-700 backdrop-blur-sm dark:border-blue-800/80 dark:bg-[#091224]/85 dark:text-slate-300">
                    Latar: Sesuai Produk
                </span>
                <span id="viewport-lighting-pill" class="inline-flex items-center gap-1.5 rounded-full border border-blue-200/80 bg-white/85 px-3 py-1 text-[11px] font-semibold text-blue-700 backdrop-blur-sm dark:border-blue-800/80 dark:bg-[#091224]/85 dark:text-sky-300">
                    Pencahayaan: Studio
                </span>
            </div>
        </div>
    </div>
</section>
