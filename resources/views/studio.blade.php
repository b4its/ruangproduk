<x-layouts.app title="Ruang Produk — Studio Kemasan 3D & Kustomisasi Produk">
    <div class="min-h-screen flex flex-col">
        <x-studio.header />

        <main class="mx-auto w-full max-w-[1440px] flex-1 px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
            {{-- Mobile/Tablet Quick Section Nav --}}
            <nav aria-label="Navigasi cepat studio" class="mb-4 flex items-center gap-1.5 overflow-x-auto pb-1 lg:hidden">
                <a href="#studio-section-config" class="shrink-0 rounded-full border border-blue-200 bg-white/90 px-3 py-1 text-[11px] font-semibold text-slate-700 shadow-2xs dark:border-sky-500/30 dark:bg-[#0B132B] dark:text-slate-200">
                    Konfigurasi
                </a>
                <a href="#studio-section-viewport" class="shrink-0 rounded-full border border-blue-200 bg-white/90 px-3 py-1 text-[11px] font-semibold text-slate-700 shadow-2xs dark:border-sky-500/30 dark:bg-[#0B132B] dark:text-slate-200">
                    Kanvas 3D
                </a>
                <a href="#studio-section-custom" class="shrink-0 rounded-full border border-blue-200 bg-white/90 px-3 py-1 text-[11px] font-semibold text-slate-700 shadow-2xs dark:border-sky-500/30 dark:bg-[#0B132B] dark:text-slate-200">
                    Warna &amp; Bahan
                </a>
                <a href="#studio-section-shelf" class="shrink-0 rounded-full border border-blue-200 bg-white/90 px-3 py-1 text-[11px] font-semibold text-slate-700 shadow-2xs dark:border-sky-500/30 dark:bg-[#0B132B] dark:text-slate-200">
                    Rak Toko
                </a>
                <a href="#studio-section-history" class="shrink-0 rounded-full border border-blue-200 bg-white/90 px-3 py-1 text-[11px] font-semibold text-slate-700 shadow-2xs dark:border-sky-500/30 dark:bg-[#0B132B] dark:text-slate-200">
                    Riwayat
                </a>
            </nav>

            <div class="grid grid-cols-1 items-start gap-4 sm:gap-6 lg:grid-cols-12">
                <div id="studio-section-config" class="scroll-mt-20 lg:sticky lg:top-20 lg:col-span-5 xl:col-span-4">
                    <x-studio.control-panel
                        :packaging-shapes="$packagingShapes"
                        :max-product-name-length="$maxProductNameLength"
                        :max-upload-megabytes="$maxUploadMegabytes"
                    />
                </div>

                <div class="space-y-4 sm:space-y-6 lg:col-span-7 xl:col-span-8">
                    <div id="studio-section-viewport" class="scroll-mt-20">
                        <x-studio.viewport-3d
                            :lighting-modes="$lightingModes"
                            :background-templates="$backgroundTemplates"
                        />
                    </div>

                    <div id="studio-section-custom" class="scroll-mt-20">
                        <x-studio.customization-panel />
                    </div>

                    <div id="studio-section-shelf" class="scroll-mt-20">
                        <x-studio.shelf-simulator />
                    </div>

                    <div id="studio-section-history" class="scroll-mt-20">
                        <x-studio.history-panel />
                    </div>
                </div>
            </div>
        </main>

        <footer class="border-t border-blue-200/70 bg-white/70 py-4 text-center text-xs text-slate-500 dark:border-blue-900/50 dark:bg-[#091224]/80 dark:text-slate-400">
            <div class="mx-auto flex max-w-[1440px] flex-wrap items-center justify-center gap-2 px-4 sm:px-6 lg:px-8">
                <span class="font-semibold text-slate-700 dark:text-slate-300">Ruang Produk — Studio Pratinjau Kemasan 3D UMKM</span>
            </div>
        </footer>
    </div>
</x-layouts.app>
