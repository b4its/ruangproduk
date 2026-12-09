<section class="rounded-2xl border border-blue-200/80 bg-white p-5 shadow-sm shadow-blue-950/5 transition-colors duration-200 dark:border-blue-900/60 dark:bg-[#0d182e]">
    <div class="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-blue-100 pb-4 dark:border-blue-900/60">
        <div class="flex items-center gap-2.5">
            <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-sky-400">
                <i data-lucide="store" class="h-4 w-4" aria-hidden="true"></i>
            </div>
            <div>
                <h3 class="text-sm font-bold text-slate-900 dark:text-white">Simulasi Etalase Rak Kompetitor</h3>
                <p class="text-xs text-slate-500 dark:text-slate-400">
                    Bandingkan daya tarik produk Anda di tengah 5 produk kompetitor dengan uji pandangan sekilas 3 detik
                </p>
            </div>
        </div>

        <div class="flex flex-wrap items-center gap-2">
            <button
                id="shelf-pulse-btn"
                type="button"
                class="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100 dark:border-blue-800 dark:bg-blue-950/60 dark:text-sky-300 dark:hover:bg-blue-950"
            >
                <i data-lucide="timer" class="h-3.5 w-3.5" aria-hidden="true"></i>
                <span id="shelf-pulse-label">Uji Kilas 3 Detik</span>
            </button>

            <button
                id="shelf-blur-toggle"
                type="button"
                aria-pressed="false"
                class="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-blue-400 hover:bg-blue-50 dark:border-blue-800 dark:bg-[#091224] dark:text-slate-200 dark:hover:border-sky-500 dark:hover:bg-blue-950/60"
            >
                <i data-lucide="eye-off" class="h-3.5 w-3.5 text-blue-600 dark:text-sky-400" aria-hidden="true"></i>
                <span id="shelf-blur-label">Aktifkan Blur Pandangan</span>
            </button>
        </div>
    </div>

    {{-- Shelf Stage --}}
    <div class="relative overflow-hidden rounded-2xl border border-blue-200/80 bg-gradient-to-b from-slate-100 via-blue-50/40 to-slate-200/80 p-4 sm:p-5 dark:border-blue-900/70 dark:from-[#091224] dark:via-[#0b162c] dark:to-[#071020]">
        <div
            id="competitor-shelf-grid"
            class="shelf-blur-target grid grid-cols-2 items-end gap-3 sm:grid-cols-3 lg:grid-cols-6"
        >
            {{-- Populated safely by studioController.js via DOM textContent & Canvas data URLs --}}
        </div>

        {{-- Store shelf rail --}}
        <div class="mt-3 h-3 w-full rounded-b-lg border-t border-blue-300/70 bg-gradient-to-r from-blue-700 via-blue-600 to-sky-600 shadow-md dark:border-sky-700/70 dark:from-blue-900 dark:via-blue-800 dark:to-sky-900"></div>

        <div class="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-400">
            <span id="shelf-status-note">
                Posisi produk Anda ditempatkan di slot tengah sejajar mata (eye-level) untuk evaluasi daya saing visual.
            </span>
            <span id="shelf-standout-badge" class="rounded-full bg-blue-100 px-2.5 py-0.5 font-semibold text-blue-800 dark:bg-blue-950 dark:text-sky-300">
                Status Rak: Placeholder
            </span>
        </div>
    </div>
</section>
