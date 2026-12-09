# P1-004-E — Rendered preview evidence

**Task:** FYNX-P1-004 · **Phase:** 1 — Product Blueprint and Architecture Lock  
**Status:** PARTIAL — rendered evidence exists for five primary tab surfaces only  
**Evidence branch:** `phase1/visual-preview-evidence`  
**Preview source:** `poc/fynx-visual-preview`  
**Preview commit:** `d3bad33e7014389bce2d570756ed369e8f20f6b3`  
**Workflow:** [FYNX Phase 1 Visual Evidence — run 48375551298](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48375551298)  
**Artifact:** [Download 10 rendered screenshots](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48375551298/artifacts/16322425239)  
**Artifact name:** `fynx-phase1-visual-preview-d3bad33e7014389bce2d570756ed369e8f20f6b3`  
**Artifact size:** 571,095 bytes · **Retention:** 30 days

## What was rendered

The isolated static browser prototype was aligned to the Phase 1 mirror-glass direction: warm light surfaces, restrained green accent, subtle borders/shadows, visible keyboard focus and reduced-motion handling. Product art remains placeholder content; the prototype is not production UI.

| Primary surface | Phone capture | Desktop capture |
|---|---|---|
| Home | 390×844 | 1440×1000 |
| Discover | 390×844 | 1440×1000 |
| Create | 390×844 | 1440×1000 |
| Messages | 390×844 | 1440×1000 |
| Me | 390×844 | 1440×1000 |

## Automated checks

The Playwright workflow completed successfully and:
- rendered and uploaded exactly 10 PNG screenshots;
- verified the expected active tab for each of the five destinations;
- checked for horizontal overflow at both viewport widths;
- verified the Home feed Like control changes to its Liked state.

## Scope and limitations

This evidence does **not** prove:
- all 59 normative screen specifications have been visually implemented;
- a native Android/iOS application exists or has been built;
- the visual output has passed human design review or a full WCAG/axe audit;
- 200% text scaling, screen-reader behaviour, OS safe areas, dark theme or real device rendering;
- the OPPO A5 CPH2727 has been tested.

The prototype branch is separate from `appjet` and was not merged into `main`. The screenshot artifact is a temporary GitHub Actions artifact; retain a copy before its 30-day expiry if long-term evidence is required.

**P1-004 remains PARTIAL.** The written 59-screen specifications are complete and five tab-level surfaces have actual browser-rendered evidence. Native critical-journey rendering, Project Owner visual acceptance, hardware measurement and screen-reader validation remain open.
