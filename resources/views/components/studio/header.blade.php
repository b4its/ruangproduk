<header class="sticky top-0 z-30 border-b border-blue-200/80 bg-white/80 backdrop-blur-xl transition-colors duration-200 dark:border-sky-500/20 dark:bg-[#060d1c]/85">
    <div class="mx-auto flex max-w-[1440px] items-center justify-between gap-2.5 px-3 py-2.5 sm:gap-4 sm:px-6 sm:py-3.5 lg:px-8">
        <div class="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
            <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 via-blue-500 to-cyan-400 text-white shadow-lg shadow-blue-600/30 ring-1 ring-white/30 sm:h-11 sm:w-11 dark:from-blue-500 dark:to-cyan-400 dark:shadow-sky-500/25">
                <i data-lucide="box" class="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true"></i>
            </div>
            <div class="min-w-0">
                <div class="flex items-center gap-2">
                    <h1 class="whitespace-nowrap text-base font-bold tracking-tight text-slate-900 sm:text-xl dark:text-white">
                        Ruang Produk
                    </h1>
                    <span class="hidden items-center gap-1 whitespace-nowrap rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700 lg:inline-flex dark:border-blue-800 dark:bg-blue-950/70 dark:text-blue-300">
                        <i data-lucide="sparkles" class="h-3 w-3" aria-hidden="true"></i>
                        <span>Studio Kemasan 3D</span>
                    </span>
                </div>
                <p class="hidden truncate text-xs text-slate-600 md:block dark:text-slate-400">
                    Pratinjau kemasan 3D interaktif, kustomisasi material detail, dan simulasi rak ritel UMKM
                </p>
            </div>
        </div>

        <div class="flex shrink-0 items-center gap-2 sm:gap-3">
            <div class="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-sky-200 bg-sky-50/90 px-2.5 py-1 text-[11px] font-medium text-sky-800 sm:px-3 sm:py-1.5 sm:text-xs dark:border-sky-800/70 dark:bg-sky-950/50 dark:text-sky-300">
                <i data-lucide="shield-check" class="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-sky-400" aria-hidden="true"></i>
                <span class="hidden lg:inline">Mode Tamu Aktif • 100% Client-Side</span>
                <span class="lg:hidden">Mode Tamu</span>
            </div>

            <button
                id="theme-toggle-btn"
                type="button"
                aria-pressed="false"
                aria-label="Ubah tema terang atau gelap"
                class="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-xl border border-blue-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition hover:border-blue-400 hover:bg-blue-50/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 sm:gap-2 sm:px-3.5 sm:py-2 dark:border-blue-800/80 dark:bg-[#0e1b35] dark:text-slate-200 dark:hover:border-sky-500 dark:hover:bg-blue-950/70"
            >
                <span class="dark:hidden inline-flex items-center gap-1.5">
                    <i data-lucide="moon" class="h-4 w-4 text-blue-600" aria-hidden="true"></i>
                    <span class="hidden sm:inline">Mode Gelap</span>
                </span>
                <span class="hidden dark:inline-flex items-center gap-1.5">
                    <i data-lucide="sun" class="h-4 w-4 text-sky-400" aria-hidden="true"></i>
                    <span class="hidden sm:inline">Mode Terang</span>
                </span>
            </button>
        </div>
    </div>
</header>
