@props([
    'sizeClass' => 'h-10 w-10 sm:h-11 sm:w-11',
])

<div {{ $attributes->merge(['class' => "inline-flex shrink-0 items-center justify-center rounded-xl border border-blue-200/80 bg-[#F0F5FF] p-1.5 shadow-sm shadow-blue-600/15 dark:border-sky-500/30 dark:bg-[#0B132B] dark:shadow-sky-500/20 {$sizeClass}"]) }}>
    <svg viewBox="0 0 128 128" fill="none" class="h-full w-full" aria-hidden="true">
        <defs>
            <linearGradient id="rp-logo-grad" x1="18" y1="16" x2="110" y2="112" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#00C2FF" />
                <stop offset="55%" stop-color="#0075FF" />
                <stop offset="100%" stop-color="#0052FF" />
            </linearGradient>
            <linearGradient id="rp-logo-left" x1="26" y1="62" x2="64" y2="112" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#0088FF" />
                <stop offset="100%" stop-color="#0044CC" />
            </linearGradient>
            <linearGradient id="rp-logo-right" x1="64" y1="62" x2="102" y2="112" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#00C2FF" />
                <stop offset="100%" stop-color="#0052FF" />
            </linearGradient>
        </defs>

        {{-- Top back flaps --}}
        <polygon points="64,12 28,31 44,42 64,31" fill="#00C2FF" />
        <polygon points="64,12 100,31 84,42 64,31" fill="#0088FF" />

        {{-- Front outward flaps --}}
        <polygon points="27,44 10,58 43,75 60,61" fill="url(#rp-logo-grad)" />
        <polygon points="101,44 118,58 85,75 68,61" fill="#00C2FF" />

        {{-- Center luminous orb --}}
        <circle cx="64" cy="47" r="15.5" fill="url(#rp-logo-grad)" />
        <circle cx="58.5" cy="41.5" r="4.6" fill="#F0F5FF" />
        <circle cx="69.5" cy="52.5" r="2" fill="#BAE6FD" opacity="0.9" />

        {{-- Isometric lower box --}}
        <polygon points="29,71 64,89 64,118 29,100" fill="url(#rp-logo-left)" />
        <polygon points="99,71 64,89 64,118 99,100" fill="url(#rp-logo-right)" />
    </svg>
</div>
