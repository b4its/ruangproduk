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
                    <a href="#keamanan" class="transition hover:text-[#0052FF] dark:hover:text-[#00C2FF]">Keamanan Desain</a>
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
                        class="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0052FF] to-[#0095FF] px-3 py-1.5 text-xs font-bold text-white shadow-md shadow-blue-600/25 transition hover:from-blue-700 hover:to-sky-600 sm:px-4 sm:py-2"
                    >
                        <i data-lucide="box" class="h-3.5 w-3.5" aria-hidden="true"></i>
                        <span>Buka Studio 3D</span>
                    </a>
                </div>
            </div>
        </header>

        <main class="flex-1">
            {{-- Hero Section --}}
            <section class="mx-auto max-w-[1440px] px-4 pt-10 pb-12 sm:px-6 sm:pt-14 sm:pb-16 lg:px-8 lg:pt-20">
                <div class="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
                    <div class="space-y-6 lg:col-span-7">
                        <div class="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-[#F0F5FF] px-3.5 py-1.5 text-xs font-bold text-[#0052FF] dark:border-sky-500/30 dark:bg-[#0B132B] dark:text-[#00C2FF]">
                            <i data-lucide="sparkles" class="h-3.5 w-3.5" aria-hidden="true"></i>
                            <span>Gratis Langsung Pakai • Tanpa Login atau Daftar Akun</span>
                        </div>

                        <h1 class="text-3xl font-extrabold leading-tight tracking-tight text-[#0B132B] sm:text-4xl lg:text-5xl dark:text-[#F0F5FF]">
                            Lihat Desain Kemasan Produk Anda dalam
                            <span class="bg-gradient-to-r from-[#0052FF] to-[#00C2FF] bg-clip-text text-transparent">Bentuk 3D Nyata</span>
                            Sebelum Dicetak
                        </h1>

                        <p class="max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
                            Sering khawatir hasil cetak kemasan terlihat aneh, warna tutup botol kurang cocok, atau produk kalah menonjol di rak toko?
                            Di <strong>RuangProduk</strong>, Anda cukup memasukkan gambar label 2D biasa untuk langsung melihat tampilannya pada kemasan 3D yang bisa diputar 360 derajat.
                        </p>

                        <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
                            <a
                                href="{{ route('studio') }}"
                                class="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0052FF] to-[#0095FF] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/30 transition hover:from-blue-700 hover:to-sky-600"
                            >
                                <i data-lucide="play" class="h-4 w-4" aria-hidden="true"></i>
                                <span>Mulai Simulasi di Studio</span>
                            </a>

                            <a
                                href="#cara-kerja"
                                class="inline-flex items-center justify-center gap-2 rounded-xl border border-blue-200 bg-white/90 px-5 py-3.5 text-sm font-bold text-slate-700 transition hover:border-blue-400 hover:bg-blue-50 dark:border-sky-500/30 dark:bg-[#0B132B] dark:text-slate-200 dark:hover:border-sky-400"
                            >
                                <span>Pelajari Cara Kerja</span>
                                <i data-lucide="arrow-down" class="h-4 w-4 text-[#0052FF] dark:text-[#00C2FF]" aria-hidden="true"></i>
                            </a>
                        </div>

                        <div class="grid grid-cols-3 gap-3 pt-2 sm:max-w-lg">
                            <div class="futuristic-card rounded-xl border border-blue-200/80 p-3 dark:border-sky-500/25">
                                <p class="text-lg font-extrabold text-[#0052FF] sm:text-xl dark:text-[#00C2FF]">6 Model</p>
                                <p class="text-[11px] font-medium text-slate-600 dark:text-slate-400">Bentuk Kemasan 3D</p>
                            </div>
                            <div class="futuristic-card rounded-xl border border-blue-200/80 p-3 dark:border-sky-500/25">
                                <p class="text-lg font-extrabold text-[#0052FF] sm:text-xl dark:text-[#00C2FF]">Real-Time</p>
                                <p class="text-[11px] font-medium text-slate-600 dark:text-slate-400">Ubah Warna &amp; Bahan</p>
                            </div>
                            <div class="futuristic-card rounded-xl border border-blue-200/80 p-3 dark:border-sky-500/25">
                                <p class="text-lg font-extrabold text-[#0052FF] sm:text-xl dark:text-[#00C2FF]">PNG / JPG</p>
                                <p class="text-[11px] font-medium text-slate-600 dark:text-slate-400">Unduh Gambar 3D</p>
                            </div>
                        </div>
                    </div>

                    {{-- Visual Showcase Card: 6 Packaging Templates --}}
                    <div class="lg:col-span-5">
                        <div class="futuristic-card relative rounded-3xl border border-blue-200/80 p-5 sm:p-6 dark:border-sky-500/30">
                            <div class="mb-4 flex items-center justify-between gap-2">
                                <div class="flex items-center gap-2.5">
                                    <x-studio.brand-logo size-class="h-9 w-9" />
                                    <div>
                                        <h2 class="text-sm font-bold text-[#0B132B] dark:text-[#F0F5FF]">6 Pilihan Bentuk Kemasan</h2>
                                        <p class="text-[11px] text-slate-500 dark:text-slate-400">Siap pakai untuk produk kuliner, minuman &amp; skincare</p>
                                    </div>
                                </div>
                                <span class="rounded-full bg-blue-100 px-2.5 py-0.5 text-[11px] font-bold text-[#0052FF] dark:bg-blue-950 dark:text-[#00C2FF]">
                                    360° Interaktif
                                </span>
                            </div>

                            <div class="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-2">
                                @foreach ($packagingCatalog as $item)
                                    <div class="rounded-xl border border-blue-100 bg-[#F0F5FF]/70 p-3 transition hover:border-blue-400 dark:border-sky-500/20 dark:bg-[#0B132B]/70">
                                        <div class="mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#0052FF] shadow-2xs dark:bg-blue-950 dark:text-[#00C2FF]">
                                            <i data-lucide="{{ $item['icon'] }}" class="h-4 w-4" aria-hidden="true"></i>
                                        </div>
                                        <p class="text-xs font-bold text-slate-900 dark:text-white">{{ $item['name'] }}</p>
                                        <p class="mt-0.5 text-[11px] leading-snug text-slate-600 dark:text-slate-400">{{ $item['note'] }}</p>
                                    </div>
                                @endforeach
                            </div>

                            <div class="mt-4 flex items-center justify-between gap-3 rounded-xl border border-blue-100 bg-white/80 px-3.5 py-2.5 text-xs dark:border-sky-500/20 dark:bg-[#091224]">
                                <span class="font-medium text-slate-600 dark:text-slate-300">Belum punya gambar desain? Tersedia 2 contoh siap coba.</span>
                                <a href="{{ route('studio') }}" class="shrink-0 font-bold text-[#0052FF] hover:underline dark:text-[#00C2FF]">
                                    Coba Sekarang
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {{-- Manfaat Utama --}}
            <section id="manfaat" class="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
                <div class="mb-8 max-w-2xl">
                    <span class="text-xs font-bold uppercase tracking-wider text-[#0052FF] dark:text-[#00C2FF]">Kenapa RuangProduk?</span>
                    <h2 class="mt-1 text-2xl font-extrabold text-[#0B132B] sm:text-3xl dark:text-[#F0F5FF]">
                        Bantu UMKM Menghemat Biaya Cetak &amp; Tampil Lebih Meyakinkan
                    </h2>
                </div>

                <div class="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-3">
                    <div class="futuristic-card rounded-2xl border border-blue-200/80 p-5 sm:p-6 dark:border-sky-500/25">
                        <div class="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-[#0052FF] dark:bg-blue-950 dark:text-[#00C2FF]">
                            <i data-lucide="rotate-cw" class="h-5 w-5" aria-hidden="true"></i>
                        </div>
                        <h3 class="text-base font-bold text-[#0B132B] dark:text-white">Putar &amp; Cek dari Semua Sisi</h3>
                        <p class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                            Putar kemasan 360 derajat dan perbesar gambar untuk memastikan tulisan merek, logo, dan ukuran label pas sebelum masuk percetakan.
                        </p>
                    </div>

                    <div class="futuristic-card rounded-2xl border border-blue-200/80 p-5 sm:p-6 dark:border-sky-500/25">
                        <div class="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-[#0052FF] dark:bg-blue-950 dark:text-[#00C2FF]">
                            <i data-lucide="palette" class="h-5 w-5" aria-hidden="true"></i>
                        </div>
                        <h3 class="text-base font-bold text-[#0B132B] dark:text-white">Atur Warna Bagian Kemasan</h3>
                        <p class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                            Sesuaikan warna bodi, tutup botol, cincin leher, hingga bagian bawah secara detail, atau pilih efek bahan doff, satin, kilap, dan metalik.
                        </p>
                    </div>

                    <div class="futuristic-card rounded-2xl border border-blue-200/80 p-5 sm:p-6 dark:border-sky-500/25">
                        <div class="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-[#0052FF] dark:bg-blue-950 dark:text-[#00C2FF]">
                            <i data-lucide="store" class="h-5 w-5" aria-hidden="true"></i>
                        </div>
                        <h3 class="text-base font-bold text-[#0B132B] dark:text-white">Simulasi Rak Toko &amp; Unduh Gambar</h3>
                        <p class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                            Lihat perbandingan produk Anda di sebelah 5 produk lain di etalase rak toko, lalu unduh gambar 3D berlatar transparan atau berwarna untuk materi promosi.
                        </p>
                    </div>
                </div>
            </section>

            {{-- Cara Kerja (3 Langkah Mudah) --}}
            <section id="cara-kerja" class="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
                <div class="futuristic-card rounded-3xl border border-blue-200/80 p-6 sm:p-8 lg:p-10 dark:border-sky-500/25">
                    <div class="mb-8 flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <span class="text-xs font-bold uppercase tracking-wider text-[#0052FF] dark:text-[#00C2FF]">Panduan Singkat</span>
                            <h2 class="mt-1 text-2xl font-extrabold text-[#0B132B] sm:text-3xl dark:text-[#F0F5FF]">
                                Cara Menggunakan dalam 3 Langkah Mudah
                            </h2>
                        </div>
                        <a href="{{ route('studio') }}" class="inline-flex items-center gap-1.5 text-xs font-bold text-[#0052FF] hover:underline dark:text-[#00C2FF]">
                            <span>Langsung Buka Studio</span>
                            <i data-lucide="arrow-right" class="h-4 w-4" aria-hidden="true"></i>
                        </a>
                    </div>

                    <div class="grid grid-cols-1 gap-5 md:grid-cols-3">
                        <div class="rounded-2xl border border-blue-100 bg-[#F0F5FF]/70 p-5 dark:border-sky-500/20 dark:bg-[#0B132B]/70">
                            <span class="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#0052FF] text-sm font-extrabold text-white">1</span>
                            <h3 class="mt-3 text-base font-bold text-slate-900 dark:text-white">Tulis Nama &amp; Pilih Bentuk</h3>
                            <p class="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                                Ketik nama produk Anda dan pilih salah satu dari 6 bentuk kemasan (Kotak, Botol, Pouch, Kaleng, Toples, atau Botol Pump).
                            </p>
                        </div>

                        <div class="rounded-2xl border border-blue-100 bg-[#F0F5FF]/70 p-5 dark:border-sky-500/20 dark:bg-[#0B132B]/70">
                            <span class="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#0052FF] text-sm font-extrabold text-white">2</span>
                            <h3 class="mt-3 text-base font-bold text-slate-900 dark:text-white">Masukkan Desain 2D</h3>
                            <p class="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                                Unggah gambar desain kemasan Anda (PNG, JPG, atau WEBP) atau klik tombol contoh preset yang sudah tersedia untuk langsung melihat pratinjau 3D secara langsung.
                            </p>
                        </div>

                        <div class="rounded-2xl border border-blue-100 bg-[#F0F5FF]/70 p-5 dark:border-sky-500/20 dark:bg-[#0B132B]/70">
                            <span class="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#0052FF] text-sm font-extrabold text-white">3</span>
                            <h3 class="mt-3 text-base font-bold text-slate-900 dark:text-white">Simpan &amp; Unduh Gambar</h3>
                            <p class="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                                Atur warna tutup, bodi, dan latar belakang sesuai selera, tekan <strong>Simpan Model Produk</strong> untuk mencatat riwayat, lalu unduh hasilnya dalam format PNG atau JPG.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {{-- Keamanan & Privasi --}}
            <section id="keamanan" class="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
                <div class="futuristic-card flex flex-col items-start justify-between gap-6 rounded-3xl border border-blue-200/80 p-6 sm:p-8 lg:flex-row lg:items-center dark:border-sky-500/25">
                    <div class="flex items-start gap-4">
                        <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-100 text-[#0052FF] dark:bg-blue-950 dark:text-[#00C2FF]">
                            <i data-lucide="shield-check" class="h-6 w-6" aria-hidden="true"></i>
                        </div>
                        <div>
                            <h2 class="text-lg font-extrabold text-[#0B132B] sm:text-xl dark:text-white">
                                Kerahasiaan Desain Produk Anda Terjaga 100%
                            </h2>
                            <p class="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                                Seluruh proses perubahan gambar 2D menjadi kemasan 3D berjalan langsung di memori peramban (browser) perangkat Anda.
                                File desain baru Anda tidak pernah dikirim atau disimpan di server luar, dan riwayat pengujian tersimpan lokal hanya di perangkat Anda.
                            </p>
                        </div>
                    </div>

                    <a
                        href="{{ route('studio') }}"
                        class="inline-flex shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-[#0052FF] to-[#0095FF] px-6 py-3 text-sm font-bold text-white shadow-md shadow-blue-600/25 transition hover:from-blue-700 hover:to-sky-600"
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
