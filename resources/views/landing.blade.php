@props([
    'packagingCatalog' => [],
])

<x-layouts.app title="RuangProduk — Pratinjau Kemasan 3D Mudah & Cepat untuk UMKM">
    <div class="flex min-h-screen flex-col">
        {{-- Sticky Futuristic Navbar --}}
        <header class="sticky top-0 z-30 border-b border-blue-200/80 bg-white/80 backdrop-blur-xl transition-colors duration-200 dark:border-sky-500/20 dark:bg-[#060d1c]/85">
            <div class="mx-auto flex max-w-[1440px] items-center justify-between gap-2.5 px-3 py-2.5 sm:gap-4 sm:px-6 sm:py-3.5 lg:px-8">
                <a href="{{ route('home') }}" class="flex min-w-0 items-center gap-2.5 sm:gap-3">
                    <x-studio.brand-logo size-class="h-9 w-9 sm:h-11 sm:w-11" />
                    <div class="min-w-0">
                        <span class="block whitespace-nowrap text-base font-extrabold tracking-tight sm:text-xl">
                            <span class="text-[#0B132B] dark:text-[#F0F5FF]">Ruang</span><span class="text-[#0052FF] dark:text-[#00C2FF]">Produk</span>
                        </span>
                        <span class="hidden truncate text-[11px] font-medium text-slate-500 sm:block dark:text-slate-400">
                            Studio Kemasan 3D untuk UMKM
                        </span>
                    </div>
                </a>

                <nav class="hidden items-center gap-6 text-xs font-semibold text-slate-600 md:flex dark:text-slate-300" aria-label="Navigasi beranda">
                    <a href="#manfaat" class="transition hover:text-[#0052FF] dark:hover:text-[#00C2FF]">Manfaat</a>
                    <a href="#cara-kerja" class="transition hover:text-[#0052FF] dark:hover:text-[#00C2FF]">Cara Kerja</a>
                </nav>

                <div class="flex shrink-0 items-center gap-2 sm:gap-2.5">
                    <button
                        id="theme-toggle-btn"
                        type="button"
                        aria-pressed="false"
                        aria-label="Ubah tema terang atau gelap"
                        class="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-xl border border-blue-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition hover:border-blue-400 hover:bg-blue-50/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 sm:px-3 dark:border-blue-800/80 dark:bg-[#0e1b35] dark:text-slate-200 dark:hover:border-sky-500 dark:hover:bg-blue-950/70"
                    >
                        <span class="dark:hidden inline-flex items-center gap-1.5">
                            <i data-lucide="moon" class="h-4 w-4 text-[#0052FF]" aria-hidden="true"></i>
                            <span class="hidden sm:inline">Mode Gelap</span>
                        </span>
                        <span class="hidden dark:inline-flex items-center gap-1.5">
                            <i data-lucide="sun" class="h-4 w-4 text-[#00C2FF]" aria-hidden="true"></i>
                            <span class="hidden sm:inline">Mode Terang</span>
                        </span>
                    </button>

                    <a
                        href="{{ route('studio') }}"
                        class="rp-btn-primary inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold text-white sm:px-4 sm:py-2"
                    >
                        <i data-lucide="box" class="h-3.5 w-3.5" aria-hidden="true"></i>
                        <span>Buka Studio 3D</span>
                    </a>
                </div>
            </div>
        </header>

        <main class="flex-1 overflow-x-clip">
            {{-- Hero Section --}}
            <section class="relative mx-auto max-w-[1440px] px-4 pt-10 pb-12 sm:px-6 sm:pt-14 sm:pb-16 lg:px-8 lg:pt-20">
                <div class="pointer-events-none absolute -top-10 left-1/3 h-64 w-64 rounded-full bg-[#00C2FF]/15 blur-3xl dark:bg-[#00C2FF]/15" aria-hidden="true"></div>
                <div class="relative grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
                    <div class="space-y-6 lg:col-span-7">
                        <div class="inline-flex items-center gap-2 rounded-full border border-blue-200/90 bg-white/85 px-3.5 py-1.5 text-xs font-bold text-[#0052FF] shadow-xs backdrop-blur-md dark:border-sky-500/35 dark:bg-[#0B132B]/90 dark:text-[#00C2FF]">
                            <span class="relative flex h-2 w-2" aria-hidden="true">
                                <span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#00C2FF] opacity-75"></span>
                                <span class="relative inline-flex h-2 w-2 rounded-full bg-[#0052FF] dark:bg-[#00C2FF]"></span>
                            </span>
                            <span>Gratis Langsung Pakai • Tanpa Login atau Daftar Akun</span>
                        </div>

                        <h1 class="text-3xl font-extrabold leading-[1.14] tracking-tight text-[#0B132B] sm:text-4xl lg:text-5xl dark:text-[#F0F5FF]">
                            Lihat Desain Kemasan Produk Anda dalam
                            <span class="bg-gradient-to-r from-[#0052FF] via-[#0088FF] to-[#00C2FF] bg-clip-text text-transparent">Bentuk 3D Nyata</span>
                            Sebelum Dicetak
                        </h1>

                        <p class="max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
                            Sering khawatir hasil cetak kemasan terlihat aneh, warna tutup botol kurang cocok, atau produk kalah menonjol di rak toko?
                            Di <strong>RuangProduk</strong>, Anda cukup memasukkan gambar label 2D biasa untuk langsung melihat tampilannya pada kemasan 3D yang bisa diputar 360 derajat.
                        </p>

                        <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
                            <a
                                href="{{ route('studio') }}"
                                class="rp-btn-primary inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold text-white"
                            >
                                <i data-lucide="play" class="h-4 w-4" aria-hidden="true"></i>
                                <span>Mulai Simulasi di Studio</span>
                            </a>

                            <a
                                href="#cara-kerja"
                                class="inline-flex items-center justify-center gap-2 rounded-xl border border-blue-200 bg-white/90 px-5 py-3.5 text-sm font-bold text-slate-700 shadow-xs transition hover:-translate-y-0.5 hover:border-blue-400 hover:bg-blue-50 dark:border-sky-500/30 dark:bg-[#0B132B] dark:text-slate-200 dark:hover:border-sky-400"
                            >
                                <span>Pelajari Cara Kerja</span>
                                <i data-lucide="arrow-down" class="h-4 w-4 text-[#0052FF] dark:text-[#00C2FF]" aria-hidden="true"></i>
                            </a>
                        </div>

                        <div class="grid grid-cols-3 gap-3 pt-2 sm:max-w-lg">
                            <div class="futuristic-card rp-card-interactive rounded-2xl border border-blue-200/80 p-3.5 dark:border-sky-500/25">
                                <div class="mb-1 flex items-center justify-between">
                                    <p class="text-lg font-extrabold text-[#0052FF] sm:text-xl dark:text-[#00C2FF]">6 Model</p>
                                    <i data-lucide="layers" class="h-4 w-4 text-[#0052FF]/70 dark:text-[#00C2FF]/80" aria-hidden="true"></i>
                                </div>
                                <p class="text-[11px] font-medium text-slate-600 dark:text-slate-400">Bentuk Kemasan 3D</p>
                            </div>
                            <div class="futuristic-card rp-card-interactive rounded-2xl border border-blue-200/80 p-3.5 dark:border-sky-500/25">
                                <div class="mb-1 flex items-center justify-between">
                                    <p class="text-lg font-extrabold text-[#0052FF] sm:text-xl dark:text-[#00C2FF]">Real-Time</p>
                                    <i data-lucide="sliders-horizontal" class="h-4 w-4 text-[#0052FF]/70 dark:text-[#00C2FF]/80" aria-hidden="true"></i>
                                </div>
                                <p class="text-[11px] font-medium text-slate-600 dark:text-slate-400">Ubah Warna &amp; Bahan</p>
                            </div>
                            <div class="futuristic-card rp-card-interactive rounded-2xl border border-blue-200/80 p-3.5 dark:border-sky-500/25">
                                <div class="mb-1 flex items-center justify-between">
                                    <p class="text-lg font-extrabold text-[#0052FF] sm:text-xl dark:text-[#00C2FF]">PNG / JPG</p>
                                    <i data-lucide="download" class="h-4 w-4 text-[#0052FF]/70 dark:text-[#00C2FF]/80" aria-hidden="true"></i>
                                </div>
                                <p class="text-[11px] font-medium text-slate-600 dark:text-slate-400">Unduh Gambar 3D</p>
                            </div>
                        </div>
                    </div>

                    {{-- Visual Showcase Card: 6 Packaging Templates --}}
                    <div class="lg:col-span-5">
                        <div class="futuristic-card relative overflow-hidden rounded-3xl border border-blue-200/90 p-5 sm:p-6 dark:border-sky-500/35">
                            <div class="pointer-events-none absolute -top-16 -right-16 h-40 w-40 rounded-full bg-[#00C2FF]/20 blur-2xl" aria-hidden="true"></div>

                            {{-- Studio Window Top Strip --}}
                            <div class="mb-4 flex items-center justify-between gap-2 border-b border-blue-100/80 pb-3.5 dark:border-sky-500/20">
                                <div class="flex items-center gap-2.5">
                                    <x-studio.brand-logo size-class="h-9 w-9" />
                                    <div>
                                        <h2 class="text-sm font-bold text-[#0B132B] dark:text-[#F0F5FF]">6 Pilihan Bentuk Kemasan</h2>
                                        <p class="text-[11px] text-slate-500 dark:text-slate-400">Siap pakai untuk kuliner, minuman &amp; skincare</p>
                                    </div>
                                </div>
                                <span class="rp-float inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-[#0052FF] dark:border-sky-500/30 dark:bg-blue-950 dark:text-[#00C2FF]">
                                    <i data-lucide="rotate-3d" class="h-3 w-3" aria-hidden="true"></i>
                                    <span>360° Interaktif</span>
                                </span>
                            </div>

                            {{-- Interactive-look 3D Visual Stage Preview --}}
                            <div class="rp-hero-stage relative mb-4 overflow-hidden rounded-2xl border border-blue-200/80 p-4 dark:border-sky-500/25">
                                <div class="pointer-events-none absolute top-2.5 left-2.5 h-3 w-3 rounded-tl border-t-2 border-l-2 border-[#0052FF]/40 dark:border-[#00C2FF]/50" aria-hidden="true"></div>
                                <div class="pointer-events-none absolute top-2.5 right-2.5 h-3 w-3 rounded-tr border-t-2 border-r-2 border-[#0052FF]/40 dark:border-[#00C2FF]/50" aria-hidden="true"></div>
                                <div class="pointer-events-none absolute bottom-2.5 left-2.5 h-3 w-3 rounded-bl border-b-2 border-l-2 border-[#0052FF]/40 dark:border-[#00C2FF]/50" aria-hidden="true"></div>
                                <div class="pointer-events-none absolute right-2.5 bottom-2.5 h-3 w-3 rounded-br border-r-2 border-b-2 border-[#0052FF]/40 dark:border-[#00C2FF]/50" aria-hidden="true"></div>

                                <div class="flex flex-wrap items-center justify-between gap-2">
                                    <span class="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-bold text-[#0052FF] shadow-2xs dark:bg-[#0B132B]/90 dark:text-[#00C2FF]">
                                        <span class="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true"></span>
                                        <span>Pratinjau Studio 3D</span>
                                    </span>
                                    <span class="rounded-full bg-white/80 px-2.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-[#0B132B]/80 dark:text-slate-300">
                                        Putar • Zoom • Kustomisasi
                                    </span>
                                </div>

                                <div class="relative mx-auto my-2 flex h-32 items-center justify-center sm:h-36">
                                    {{-- Pedestal glow ring & subtle orbit --}}
                                    <div class="pointer-events-none absolute bottom-2 h-8 w-44 rounded-full bg-gradient-to-r from-[#0052FF]/25 via-[#00C2FF]/35 to-[#0052FF]/25 blur-md" aria-hidden="true"></div>
                                    <div class="pointer-events-none absolute bottom-3 h-5 w-40 rounded-full border border-[#0052FF]/25 dark:border-[#00C2FF]/35" aria-hidden="true"></div>
                                    <div class="rp-orbit-spin pointer-events-none absolute h-28 w-28 rounded-full border border-dashed border-[#0052FF]/20 dark:border-[#00C2FF]/25" aria-hidden="true"></div>

                                    {{-- Crisp 3D Packaging Trio Illustration --}}
                                    <svg viewBox="0 0 260 128" class="rp-float relative z-10 h-28 w-auto drop-shadow-md sm:h-32" fill="none" aria-hidden="true">
                                        <defs>
                                            <linearGradient id="rpBoxFront" x1="0" y1="0" x2="1" y2="1">
                                                <stop offset="0%" stop-color="#0052FF" />
                                                <stop offset="100%" stop-color="#0095FF" />
                                            </linearGradient>
                                            <linearGradient id="rpBoxSide" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stop-color="#0039B3" />
                                                <stop offset="100%" stop-color="#0B132B" />
                                            </linearGradient>
                                            <linearGradient id="rpBoxTop" x1="0" y1="0" x2="1" y2="1">
                                                <stop offset="0%" stop-color="#60A5FA" />
                                                <stop offset="100%" stop-color="#00C2FF" />
                                            </linearGradient>
                                            <linearGradient id="rpBottleBody" x1="0" y1="0" x2="1" y2="0">
                                                <stop offset="0%" stop-color="#0284C7" />
                                                <stop offset="45%" stop-color="#38BDF8" />
                                                <stop offset="100%" stop-color="#0052FF" />
                                            </linearGradient>
                                        </defs>

                                        {{-- Center Packaging Box (Isometric 3D) --}}
                                        <polygon points="130,22 174,40 130,58 86,40" fill="url(#rpBoxTop)" />
                                        <polygon points="86,40 130,58 130,108 86,90" fill="url(#rpBoxFront)" />
                                        <polygon points="130,58 174,40 174,90 130,108" fill="url(#rpBoxSide)" />
                                        <polygon points="94,52 122,63 122,88 94,77" rx="3" fill="#F0F5FF" fill-opacity="0.92" />
                                        <rect x="98" y="61" width="16" height="4" rx="2" transform="skewY(22)" fill="#0052FF" />

                                        {{-- Left Standing Pouch --}}
                                        <path d="M36 46 L68 46 L73 102 C73 106 69 108 65 108 L39 108 C35 108 31 106 31 102 Z" fill="url(#rpBoxFront)" fill-opacity="0.9" stroke="#93C5FD" stroke-width="1.5" />
                                        <rect x="37" y="42" width="30" height="6" rx="2" fill="#00C2FF" />
                                        <rect x="41" y="62" width="22" height="24" rx="4" fill="#FFFFFF" fill-opacity="0.9" />
                                        <circle cx="52" cy="72" r="5" fill="#0052FF" />

                                        {{-- Right Bottle --}}
                                        <rect x="198" y="28" width="16" height="10" rx="2" fill="#0B132B" />
                                        <rect x="201" y="38" width="10" height="6" fill="#00C2FF" />
                                        <path d="M190 48 C190 43 222 43 222 48 L224 102 C224 106 220 108 216 108 L196 108 C192 108 188 106 188 102 Z" fill="url(#rpBottleBody)" />
                                        <rect x="193" y="62" width="26" height="28" rx="4" fill="#FFFFFF" fill-opacity="0.92" />
                                        <rect x="198" y="70" width="16" height="4" rx="2" fill="#0052FF" />
                                        <rect x="198" y="78" width="11" height="3" rx="1.5" fill="#38BDF8" />
                                    </svg>
                                </div>
                            </div>

                            <div class="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-2">
                                @foreach ($packagingCatalog as $item)
                                    <a
                                        href="{{ route('studio') }}"
                                        class="group rounded-xl border border-blue-100/90 bg-[#F0F5FF]/75 p-3 transition duration-200 hover:-translate-y-0.5 hover:border-[#0052FF]/60 hover:bg-white hover:shadow-md dark:border-sky-500/20 dark:bg-[#0B132B]/75 dark:hover:border-[#00C2FF]/60 dark:hover:bg-[#0e1b35]"
                                    >
                                        <div class="mb-2 flex items-center justify-between">
                                            <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#0052FF] shadow-2xs transition group-hover:bg-[#0052FF] group-hover:text-white dark:bg-blue-950 dark:text-[#00C2FF] dark:group-hover:bg-[#00C2FF] dark:group-hover:text-[#0B132B]">
                                                <i data-lucide="{{ $item['icon'] }}" class="h-4 w-4" aria-hidden="true"></i>
                                            </div>
                                            <i data-lucide="arrow-up-right" class="h-3.5 w-3.5 text-slate-400 opacity-0 transition group-hover:opacity-100 group-hover:text-[#0052FF] dark:group-hover:text-[#00C2FF]" aria-hidden="true"></i>
                                        </div>
                                        <p class="text-xs font-bold text-slate-900 dark:text-white">{{ $item['name'] }}</p>
                                        <p class="mt-0.5 text-[11px] leading-snug text-slate-600 dark:text-slate-400">{{ $item['note'] }}</p>
                                    </a>
                                @endforeach
                            </div>

                            <div class="mt-4 flex items-center justify-between gap-3 rounded-xl border border-blue-200/80 bg-gradient-to-r from-[#F0F5FF] to-white px-3.5 py-2.5 text-xs dark:border-sky-500/25 dark:from-[#091224] dark:to-[#0e1b35]">
                                <span class="font-medium text-slate-600 dark:text-slate-300">Belum punya gambar desain? Tersedia 2 contoh siap coba.</span>
                                <a href="{{ route('studio') }}" class="shrink-0 font-bold text-[#0052FF] hover:underline dark:text-[#00C2FF]">
                                    Coba Sekarang →
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {{-- UMKM Category Strip --}}
            <section class="mx-auto max-w-[1440px] px-4 pb-4 sm:px-6 lg:px-8" aria-label="Kategori produk UMKM yang cocok">
                <div class="futuristic-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-200/80 px-4 py-3 sm:px-6 dark:border-sky-500/25">
                    <span class="text-xs font-bold text-[#0B132B] dark:text-[#F0F5FF]">Cocok untuk berbagai produk UMKM:</span>
                    <div class="flex flex-wrap items-center gap-2">
                        @foreach ([
                            ['icon' => 'coffee', 'label' => 'Kopi & Minuman'],
                            ['icon' => 'cookie', 'label' => 'Snack & Oleh-oleh'],
                            ['icon' => 'sparkles', 'label' => 'Skincare & Kosmetik'],
                            ['icon' => 'droplets', 'label' => 'Madu & Herbal'],
                            ['icon' => 'gift', 'label' => 'Kriya & Hampers'],
                        ] as $cat)
                            <span class="inline-flex items-center gap-1.5 rounded-full border border-blue-200/80 bg-[#F0F5FF]/80 px-3 py-1 text-[11px] font-semibold text-slate-700 dark:border-sky-500/25 dark:bg-[#0B132B] dark:text-slate-200">
                                <i data-lucide="{{ $cat['icon'] }}" class="h-3 w-3 text-[#0052FF] dark:text-[#00C2FF]" aria-hidden="true"></i>
                                <span>{{ $cat['label'] }}</span>
                            </span>
                        @endforeach
                    </div>
                </div>
            </section>

            {{-- Manfaat Utama --}}
            <section id="manfaat" class="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
                <div class="mb-8 max-w-2xl">
                    <span class="inline-flex items-center gap-1.5 rounded-full bg-blue-100/80 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#0052FF] dark:bg-blue-950/90 dark:text-[#00C2FF]">
                        <i data-lucide="sparkles" class="h-3 w-3" aria-hidden="true"></i>
                        <span>Kenapa RuangProduk?</span>
                    </span>
                    <h2 class="mt-2 text-2xl font-extrabold tracking-tight text-[#0B132B] sm:text-3xl dark:text-[#F0F5FF]">
                        Bantu UMKM Menghemat Biaya Cetak &amp; Tampil Lebih Meyakinkan
                    </h2>
                </div>

                <div class="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-3">
                    <div class="futuristic-card rp-card-interactive relative flex flex-col justify-between overflow-hidden rounded-2xl border border-blue-200/80 p-5 sm:p-6 dark:border-sky-500/25">
                        <div class="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#0052FF] to-[#00C2FF]" aria-hidden="true"></div>
                        <div>
                            <div class="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#0052FF] to-[#0095FF] text-white shadow-sm shadow-blue-600/25">
                                <i data-lucide="rotate-cw" class="h-5 w-5" aria-hidden="true"></i>
                            </div>
                            <h3 class="text-base font-bold text-[#0B132B] dark:text-white">Putar &amp; Cek dari Semua Sisi</h3>
                            <p class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                                Putar kemasan 360 derajat dan perbesar gambar untuk memastikan tulisan merek, logo, dan ukuran label pas sebelum masuk percetakan.
                            </p>
                        </div>
                        <div class="rp-bento-preview mt-5 flex flex-wrap items-center justify-between gap-1.5 rounded-xl p-2.5 text-[11px] font-semibold">
                            <span class="rounded-lg bg-[#0052FF] px-2 py-0.5 text-white">360° Orbit</span>
                            <span class="rounded-lg bg-white/90 px-2 py-0.5 text-slate-700 dark:bg-[#0B132B] dark:text-slate-300">Depan</span>
                            <span class="rounded-lg bg-white/90 px-2 py-0.5 text-slate-700 dark:bg-[#0B132B] dark:text-slate-300">Samping</span>
                            <span class="rounded-lg bg-white/90 px-2 py-0.5 text-slate-700 dark:bg-[#0B132B] dark:text-slate-300">Zoom</span>
                        </div>
                    </div>

                    <div class="futuristic-card rp-card-interactive relative flex flex-col justify-between overflow-hidden rounded-2xl border border-blue-200/80 p-5 sm:p-6 dark:border-sky-500/25">
                        <div class="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#0075FF] to-[#00C2FF]" aria-hidden="true"></div>
                        <div>
                            <div class="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#0075FF] to-[#00C2FF] text-white shadow-sm shadow-sky-500/25">
                                <i data-lucide="palette" class="h-5 w-5" aria-hidden="true"></i>
                            </div>
                            <h3 class="text-base font-bold text-[#0B132B] dark:text-white">Atur Warna Bagian Kemasan</h3>
                            <p class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                                Sesuaikan warna bodi, tutup botol, cincin leher, hingga bagian bawah secara detail, atau pilih efek bahan doff, satin, kilap, dan metalik.
                            </p>
                        </div>
                        <div class="rp-bento-preview mt-5 flex items-center justify-between gap-2 rounded-xl p-2.5">
                            <div class="flex items-center -space-x-1.5" aria-hidden="true">
                                <span class="h-5 w-5 rounded-full border-2 border-white bg-[#0052FF] dark:border-[#0B132B]"></span>
                                <span class="h-5 w-5 rounded-full border-2 border-white bg-[#0B132B] dark:border-[#0B132B]"></span>
                                <span class="h-5 w-5 rounded-full border-2 border-white bg-[#00C2FF] dark:border-[#0B132B]"></span>
                                <span class="h-5 w-5 rounded-full border-2 border-white bg-amber-400 dark:border-[#0B132B]"></span>
                            </div>
                            <span class="text-[11px] font-semibold text-slate-700 dark:text-slate-300">Doff • Satin • Kilap • Metalik</span>
                        </div>
                    </div>

                    <div class="futuristic-card rp-card-interactive relative flex flex-col justify-between overflow-hidden rounded-2xl border border-blue-200/80 p-5 sm:p-6 dark:border-sky-500/25">
                        <div class="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#0052FF] to-[#00C2FF]" aria-hidden="true"></div>
                        <div>
                            <div class="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#0052FF] to-[#00C2FF] text-white shadow-sm shadow-blue-600/25">
                                <i data-lucide="store" class="h-5 w-5" aria-hidden="true"></i>
                            </div>
                            <h3 class="text-base font-bold text-[#0B132B] dark:text-white">Simulasi Rak Toko &amp; Unduh Gambar</h3>
                            <p class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                                Lihat perbandingan produk Anda di sebelah 5 produk lain di etalase rak toko, lalu unduh gambar 3D berlatar transparan atau berwarna untuk materi promosi.
                            </p>
                        </div>
                        <div class="rp-bento-preview mt-5 flex items-center justify-between gap-2 rounded-xl p-2.5 text-[11px] font-semibold">
                            <span class="inline-flex items-center gap-1 text-slate-700 dark:text-slate-300">
                                <i data-lucide="layout-grid" class="h-3.5 w-3.5 text-[#0052FF] dark:text-[#00C2FF]" aria-hidden="true"></i>
                                <span>5 Produk Pembanding</span>
                            </span>
                            <span class="rounded-lg bg-emerald-500/15 px-2 py-0.5 font-bold text-emerald-700 dark:text-emerald-300">PNG Transparan</span>
                        </div>
                    </div>
                </div>
            </section>

            {{-- Cara Kerja (3 Langkah Mudah) --}}
            <section id="cara-kerja" class="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
                <div class="futuristic-card rounded-3xl border border-blue-200/80 p-6 sm:p-8 lg:p-10 dark:border-sky-500/25">
                    <div class="mb-8 flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <span class="inline-flex items-center gap-1.5 rounded-full bg-blue-100/80 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#0052FF] dark:bg-blue-950/90 dark:text-[#00C2FF]">
                                <i data-lucide="list-checks" class="h-3 w-3" aria-hidden="true"></i>
                                <span>Panduan Singkat</span>
                            </span>
                            <h2 class="mt-2 text-2xl font-extrabold tracking-tight text-[#0B132B] sm:text-3xl dark:text-[#F0F5FF]">
                                Cara Menggunakan dalam 3 Langkah Mudah
                            </h2>
                        </div>
                        <a href="{{ route('studio') }}" class="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-white px-3.5 py-2 text-xs font-bold text-[#0052FF] transition hover:border-blue-400 hover:bg-blue-50 dark:border-sky-500/30 dark:bg-[#0B132B] dark:text-[#00C2FF]">
                            <span>Langsung Buka Studio</span>
                            <i data-lucide="arrow-right" class="h-4 w-4" aria-hidden="true"></i>
                        </a>
                    </div>

                    <div class="grid grid-cols-1 gap-5 md:grid-cols-3">
                        <div class="group rounded-2xl border border-blue-100 bg-[#F0F5FF]/70 p-5 transition hover:-translate-y-0.5 hover:border-blue-300 hover:bg-white dark:border-sky-500/20 dark:bg-[#0B132B]/70 dark:hover:border-sky-400/50">
                            <span class="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#0052FF] to-[#0095FF] text-xs font-extrabold text-white shadow-sm shadow-blue-600/25">01</span>
                            <h3 class="mt-3.5 text-base font-bold text-slate-900 dark:text-white">Tulis Nama &amp; Pilih Bentuk</h3>
                            <p class="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                                Ketik nama produk Anda dan pilih salah satu dari 6 bentuk kemasan (Kotak, Botol, Pouch, Kaleng, Toples, atau Botol Pump).
                            </p>
                        </div>

                        <div class="group rounded-2xl border border-blue-100 bg-[#F0F5FF]/70 p-5 transition hover:-translate-y-0.5 hover:border-blue-300 hover:bg-white dark:border-sky-500/20 dark:bg-[#0B132B]/70 dark:hover:border-sky-400/50">
                            <span class="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#0052FF] to-[#00C2FF] text-xs font-extrabold text-white shadow-sm shadow-blue-600/25">02</span>
                            <h3 class="mt-3.5 text-base font-bold text-slate-900 dark:text-white">Masukkan Desain 2D</h3>
                            <p class="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                                Unggah gambar desain kemasan Anda (PNG, JPG, atau WEBP) atau klik tombol contoh preset yang sudah tersedia untuk langsung melihat pratinjau 3D secara langsung.
                            </p>
                        </div>

                        <div class="group rounded-2xl border border-blue-100 bg-[#F0F5FF]/70 p-5 transition hover:-translate-y-0.5 hover:border-blue-300 hover:bg-white dark:border-sky-500/20 dark:bg-[#0B132B]/70 dark:hover:border-sky-400/50">
                            <span class="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#0052FF] to-[#00C2FF] text-xs font-extrabold text-white shadow-sm shadow-blue-600/25">03</span>
                            <h3 class="mt-3.5 text-base font-bold text-slate-900 dark:text-white">Simpan &amp; Unduh Gambar</h3>
                            <p class="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                                Atur warna tutup, bodi, dan latar belakang sesuai selera, tekan <strong>Simpan Model Produk</strong> untuk mencatat riwayat, lalu unduh hasilnya dalam format PNG atau JPG.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {{-- Call to Action --}}
            <section class="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
                <div class="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0B132B] via-[#003399] to-[#0052FF] p-6 text-white shadow-xl shadow-blue-900/20 sm:p-8 lg:flex lg:items-center lg:justify-between lg:gap-8 lg:p-10">
                    <div class="pointer-events-none absolute -top-20 -right-12 h-56 w-56 rounded-full bg-[#00C2FF]/25 blur-3xl" aria-hidden="true"></div>
                    <div class="relative">
                        <h2 class="text-xl font-extrabold tracking-tight sm:text-2xl">
                            Siap Melihat Kemasan Produk Anda dalam Bentuk 3D?
                        </h2>
                        <p class="mt-2 max-w-2xl text-sm leading-relaxed text-blue-100">
                            Coba langsung seluruh bentuk kemasan, ubah warna tiap bagian sesuai selera, dan unduh hasilnya secara gratis tanpa perlu login.
                        </p>
                    </div>

                    <a
                        href="{{ route('studio') }}"
                        class="relative mt-5 inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-extrabold text-[#0052FF] shadow-lg transition hover:-translate-y-0.5 hover:bg-[#F0F5FF] lg:mt-0"
                    >
                        <span>Masuk ke Studio RuangProduk</span>
                        <i data-lucide="arrow-right" class="h-4 w-4" aria-hidden="true"></i>
                    </a>
                </div>
            </section>
        </main>

        <footer class="border-t border-blue-200/70 bg-white/75 py-4 text-center text-xs text-slate-500 backdrop-blur-md dark:border-sky-500/20 dark:bg-[#060d1c]/80 dark:text-slate-400">
            <div class="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
                <span class="font-semibold text-slate-700 dark:text-slate-300">RuangProduk — Studio Pratinjau Kemasan 3D UMKM</span>
                <span>Bebas Coba Tanpa Login • Pemrosesan Lokal di Browser</span>
            </div>
        </footer>
    </div>
</x-layouts.app>
