<section class="rounded-2xl border border-blue-200/80 bg-white p-5 shadow-sm shadow-blue-950/5 transition-colors duration-200 dark:border-blue-900/60 dark:bg-[#0d182e]">
    <div class="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-blue-100 pb-4 dark:border-blue-900/60">
        <div class="flex items-center gap-2.5">
            <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-sky-400">
                <i data-lucide="clock" class="h-4 w-4" aria-hidden="true"></i>
            </div>
            <div>
                <div class="flex items-center gap-2">
                    <h3 class="text-sm font-bold text-slate-900 dark:text-white">Riwayat Pengujian Lokal</h3>
                    <span id="history-count-badge" class="rounded-full bg-blue-100 px-2 py-0.5 text-[11px] font-bold text-blue-800 dark:bg-blue-950 dark:text-sky-300">
                        0
                    </span>
                </div>
                <p class="text-xs text-slate-500 dark:text-slate-400">
                    Tersimpan otomatis di LocalStorage browser Anda (<code class="font-mono text-[11px]">shelfclash_3d_history</code>)
                </p>
            </div>
        </div>

        <button
            id="reset-demo-btn"
            type="button"
            class="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:border-red-300 hover:bg-red-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 dark:border-red-900/70 dark:bg-red-950/50 dark:text-red-300 dark:hover:bg-red-950"
        >
            <i data-lucide="trash-2" class="h-3.5 w-3.5" aria-hidden="true"></i>
            <span>Reset Data Demo</span>
        </button>
    </div>

    <div
        id="history-feedback-banner"
        role="status"
        aria-live="polite"
        class="mb-3 hidden items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-medium text-blue-800 dark:border-blue-800 dark:bg-blue-950/60 dark:text-sky-300"
    >
        <i data-lucide="check-circle-2" class="h-3.5 w-3.5 shrink-0" aria-hidden="true"></i>
        <span id="history-feedback-text"></span>
    </div>

    <div id="history-empty-state" class="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-blue-200 bg-blue-50/30 px-4 py-7 text-center dark:border-blue-900/60 dark:bg-[#091224]">
        <i data-lucide="package" class="h-6 w-6 text-blue-400 dark:text-blue-600" aria-hidden="true"></i>
        <p class="text-xs font-medium text-slate-600 dark:text-slate-400">
            Belum ada riwayat pengujian tersimpan. Jalankan "Render 3D &amp; Analisis Visual" untuk menyimpan hasil pertama Anda.
        </p>
    </div>

    <div id="history-list" class="grid hidden grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {{-- Populated safely by studioController.js via DOM nodes & textContent --}}
    </div>
</section>
