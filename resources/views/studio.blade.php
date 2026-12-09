<x-layouts.app title="Ruang Produk — Studio Kemasan 3D & Analisis Visual">
    <div class="min-h-screen flex flex-col">
        <x-studio.header />

        <main class="mx-auto w-full max-w-[1440px] flex-1 px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
            <div class="grid grid-cols-1 items-start gap-4 sm:gap-6 lg:grid-cols-12">
                <div class="lg:sticky lg:top-20 lg:col-span-5 xl:col-span-4">
                    <x-studio.control-panel
                        :packaging-shapes="$packagingShapes"
                        :max-product-name-length="$maxProductNameLength"
                        :max-upload-megabytes="$maxUploadMegabytes"
                    />
                </div>

                <div class="space-y-4 sm:space-y-6 lg:col-span-7 xl:col-span-8">
                    <x-studio.viewport-3d
                        :lighting-modes="$lightingModes"
                        :background-templates="$backgroundTemplates"
                    />

                    <x-studio.customization-panel />

                    <x-studio.shelf-simulator />

                    <x-studio.history-panel />
                </div>
            </div>
        </main>

        <footer class="border-t border-blue-200/70 bg-white/70 py-4 text-center text-xs text-slate-500 dark:border-blue-900/50 dark:bg-[#091224]/80 dark:text-slate-400">
            <div class="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
                <span class="font-semibold text-slate-700 dark:text-slate-300">Ruang Produk — Studio Pratinjau Kemasan 3D UMKM</span>
                <span>Mode Tamu Tanpa Login • Validasi Magic Bytes • Analisis Client-Side</span>
            </div>
        </footer>
    </div>
</x-layouts.app>
