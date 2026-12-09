@props([
    'title' => config('app.name', 'Ruang Produk'),
])

<!DOCTYPE html>
<html lang="id" class="scroll-smooth">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="robots" content="noindex, nofollow, noarchive, nosnippet, noimageindex">
        <meta name="googlebot" content="noindex, nofollow, noarchive, nosnippet, noimageindex">
        <meta name="description" content="Ruang Produk — Studio web interaktif UMKM untuk pratinjau kemasan 2D ke 3D, analisis skor kontras visual, heatmap perhatian mata, dan simulasi rak kompetitor.">

        <title>{{ $title }}</title>
        <link rel="icon" type="image/svg+xml" href="{{ asset('favicon.svg') }}">
        <meta name="theme-color" content="#0052FF">

        <script @if(\Illuminate\Support\Facades\Vite::cspNonce()) nonce="{{ \Illuminate\Support\Facades\Vite::cspNonce() }}" @endif>
            (function () {
                try {
                    const saved = window.localStorage.getItem('ruang_produk_theme');
                    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
                    const useDark = saved ? saved === 'dark' : prefersDark;
                    document.documentElement.classList.toggle('dark', useDark);
                } catch (error) {
                    // Fallback to default light theme if localStorage is blocked
                }
            })();
        </script>

        @fonts
        @vite(['resources/css/app.css', 'resources/js/app.js'])
    </head>
    <body class="futuristic-shell min-h-screen overflow-x-clip text-slate-900 antialiased transition-colors duration-200 dark:text-slate-100">
        {{ $slot }}
    </body>
</html>
