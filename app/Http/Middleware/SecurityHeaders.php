<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Vite;
use Symfony\Component\HttpFoundation\Response;

class SecurityHeaders
{
    /**
     * Apply anti-crawling, anti-framing, and strict client-side Content-Security-Policy headers.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $useCsp = ! file_exists(public_path('hot'));
        $nonce = $useCsp ? Vite::useCspNonce() : null;

        /** @var Response $response */
        $response = $next($request);

        $response->headers->set('X-Robots-Tag', 'noindex, nofollow, noarchive, nosnippet, noimageindex');
        $response->headers->set('X-Content-Type-Options', 'nosniff');
        $response->headers->set('X-Frame-Options', 'DENY');
        $response->headers->set('Referrer-Policy', 'no-referrer');
        $response->headers->set('Cross-Origin-Opener-Policy', 'same-origin');
        $response->headers->set('Cross-Origin-Resource-Policy', 'same-origin');
        $response->headers->set('X-Permitted-Cross-Domain-Policies', 'none');
        $response->headers->set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');

        if ($request->isSecure()) {
            $response->headers->set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
        }

        if ($useCsp && is_string($nonce)) {
            $csp = implode(' ', [
                "default-src 'self';",
                "script-src 'self' 'nonce-{$nonce}';",
                "style-src 'self' 'unsafe-inline';",
                "img-src 'self' data: blob:;",
                "font-src 'self' data:;",
                "connect-src 'self';",
                "object-src 'none';",
                "base-uri 'self';",
                "form-action 'self';",
                "frame-ancestors 'none';",
            ]);
            $response->headers->set('Content-Security-Policy', $csp);
        }

        return $response;
    }
}
