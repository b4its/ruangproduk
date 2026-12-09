<section class="futuristic-card rounded-2xl border border-blue-200/80 p-4 transition-colors duration-200 sm:p-5 dark:border-sky-500/25">
    <div class="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-blue-100 pb-4 dark:border-blue-900/60">
        <div class="flex items-center gap-2.5">
            <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#0052FF] to-[#00C2FF] text-white shadow-xs shadow-blue-600/25">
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

    <div id="history-empty-state" class="flex flex-col items-center justify-center gap-2.5 rounded-2xl border border-dashed border-blue-200 bg-gradient-to-b from-blue-50/50 to-white/60 px-4 py-8 text-center dark:border-blue-900/60 dark:from-[#091224] dark:to-[#0B132B]/70">
        <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100/80 text-[#0052FF] dark:bg-blue-950 dark:text-[#00C2FF]">
            <i data-lucide="package" class="h-5 w-5" aria-hidden="true"></i>
        </div>
        <p class="max-w-md text-xs font-medium text-slate-600 dark:text-slate-400">
            Belum ada riwayat pengujian tersimpan. Tekan &ldquo;Simpan Model Produk&rdquo; untuk menyimpan hasil pertama Anda.
        </p>
    </div>

    <div id="history-list" class="grid hidden grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {{-- Populated safely by studioController.js via DOM nodes & textContent --}}
    </div>
</section>
