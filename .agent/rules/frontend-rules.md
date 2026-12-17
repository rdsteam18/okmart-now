---
description: Frontend UI/UX, Modern Emerald design system, Tailwind CSS v4, accessibility, and PWA rules
trigger: model_decision
---

# Frontend Rules — OKmart Now

- Consume shared components, tokens, fonts, and theme utilities from `@okmart/ui`; do not duplicate shared primitives in apps.
- Preserve Modern Emerald defaults (`#047857` primary, `#FBBF24` secondary, `12px` radius, bundled Inter + Noto Sans Devanagari) via CSS custom properties, never hardcoding business branding in components.
- Support Light, Dark, and System modes with independent Storefront (`okmart-storefront-theme`) and Admin (`okmart-admin-theme`) persistence.
- Do not invent or finalize a brand logo without owner approval.
- Keep components Server Components by default; add `"use client"` only where interactivity or browser APIs require it.
- Ensure mobile-first responsive layouts, `44px` minimum primary mobile touch targets, semantic HTML, visible focus rings, reduced-motion respect, and tabular numerals for prices/metrics.
- Never import `@okmart/config/server` in Client Components or UI primitives; use `@okmart/config/public` with statically analyzable `NEXT_PUBLIC_*` reads.
- Never cache sensitive admin, authentication, or payment data in PWA offline caches (offline browsing and cart persistence only; no offline checkout/payment).
