<header class="sticky top-0 z-30 border-b border-blue-200/80 bg-white/80 backdrop-blur-xl transition-colors duration-200 dark:border-sky-500/20 dark:bg-[#060d1c]/85">
    <div class="mx-auto flex max-w-[1440px] items-center justify-between gap-2.5 px-3 py-2.5 sm:gap-4 sm:px-6 sm:py-3.5 lg:px-8">
        <a href="{{ route('home') }}" class="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
            <x-studio.brand-logo size-class="h-10 w-10 sm:h-11 sm:w-11" />
            <div class="min-w-0">
                <div class="flex items-center gap-2">
                    <h1 class="whitespace-nowrap text-base font-extrabold tracking-tight sm:text-xl">
                        <span class="text-[#0B132B] dark:text-[#F0F5FF]">Ruang</span><span class="text-[#0052FF] dark:text-[#00C2FF]">Produk</span>
                    </h1>
                    <span class="hidden items-center gap-1 whitespace-nowrap rounded-full border border-blue-200 bg-[#F0F5FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#0052FF] lg:inline-flex dark:border-sky-500/30 dark:bg-[#0B132B] dark:text-[#00C2FF]">
                        <i data-lucide="sparkles" class="h-3 w-3" aria-hidden="true"></i>
                        <span>Studio Kemasan 3D</span>
                    </span>
                </div>
                <p class="hidden truncate text-xs text-slate-600 md:block dark:text-slate-400">
                    Pratinjau kemasan 3D interaktif, kustomisasi material detail, dan simulasi rak ritel UMKM
                </p>
            </div>
        </a>

        <div class="flex shrink-0 items-center gap-2 sm:gap-3">
            <a
                href="{{ route('home') }}"
                class="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-blue-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition hover:border-blue-400 hover:bg-blue-50/80 sm:px-3 sm:py-2 dark:border-blue-800/80 dark:bg-[#0e1b35] dark:text-slate-200 dark:hover:border-sky-500 dark:hover:bg-blue-950/70"
            >
                <i data-lucide="home" class="h-3.5 w-3.5 text-[#0052FF] dark:text-[#00C2FF]" aria-hidden="true"></i>
                <span class="hidden sm:inline">Beranda</span>
            </a>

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
