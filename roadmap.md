# Targeted marketing corrections

- [x] Correct client logos and LinkedIn URL.
- [x] Consolidate Organization metadata, localize social images, and correct locales.
- [x] Remove language flag emojis and optimize the Meta logo.
- [x] Verify both language routes and existing SEO tests without changing build, routes, dependencies, or contact logic.

- [x] Resolve the existing missing Cloud client dependency and verify preview build diagnostics, as requested in the follow-up.

Browser checks and all 19 targeted tests pass. Preview build reports build OK after restoring the required Cloud client package.
# Responsive image optimization

# Homepage Hero redesign

- [ ] Redesign only the Hero in Spanish and English, preserving the brand and using a conceptual AI-agent visual.
- [ ] Verify mobile/desktop layout and both existing CTA destinations.

- [x] Convert remaining displayed photos and logos to smaller modern formats with responsive variants.
- [x] Preserve image appearance, both languages, routing, dependencies and contact logic.
- [x] Verify rendered images on mobile and desktop and run existing tests.

Verified /es and /en at 320, 390, 768 and 1280 px: optimized assets load and no horizontal overflow. Local verification forwards asset requests to the hosted CDN because bare Vite does not serve /__l5e/. All 19 existing targeted tests pass. Largest WebP variants total 150,548 bytes versus 446,901 bytes for original sources (66.3% smaller); this is file-size reduction, not a measured visitor speed improvement.

# Hero headline and subtitle copy

- [x] Replace the Hero H1 with "Hacé crecer tu negocio con agentes de IA." (ES) / "Grow your business with AI agents." (EN), highlighting "agentes de IA." / "AI agents." in the existing primary teal.
- [x] Replace the Hero subtitle with the new copy in both languages, keeping typography, palette, breadcrumb, buttons and all other sections untouched.
- [x] Verify line composition and highlight color on /es and /en at 320, 390, 768 and 1280 px, and run the existing tests.

Verified /es and /en at 320, 390, 768 and 1280 px: headline breaks evenly, highlight uses the same text-primary teal, breadcrumb and both CTAs unchanged, no horizontal overflow. All 20 existing tests pass.

# Revert to the published version

- [x] Restore the Hero to the state published on 2026-11-11 (commit 9b31936): old headline, subtitle, CTA, channel icons and photo.
- [x] Remove the conceptual diagram files added afterwards (HeroAgentVisual.tsx, hero.css) and the AGENTS.md rule that depended on them.
- [x] Confirm the app code is byte-identical to the published commit and that the existing tests still pass.

The newer Hero (2026-11-16) stays recoverable from the History tab or the revert button on that chat message.

# Hero title and subtitle copy (2026-11-26)

- [x] Replace the Hero H1 with "Hacé crecer tu negocio con agentes de IA." (ES) / "Grow your business with AI agents." (EN), keeping the teal highlight on "agentes de IA." / "AI agents.".
- [x] Replace the Hero subtitle with the new copy in both languages, leaving badge, photo, CTA and channel icons untouched.
- [x] Verify both routes at 320, 390, 768 and 1280 px and run the existing tests.

Verified /es and /en at 320, 390, 768 and 1280 px: headline and highlight render as intended, subtitle is the new copy, badge/photo/CTA/channels unchanged, no horizontal overflow. All 20 existing tests pass.
