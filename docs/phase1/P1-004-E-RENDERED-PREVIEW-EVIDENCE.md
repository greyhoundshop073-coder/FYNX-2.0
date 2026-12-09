# P1-004-E — Rendered preview evidence

**Task:** FYNX-P1-004 · **Phase:** 1 — Product Blueprint and Architecture Lock  
**Status:** PARTIAL — rendered evidence exists for five primary tab surfaces only  
**Evidence branch:** `phase1/visual-preview-evidence`  
**Preview source:** `poc/fynx-visual-preview`  
**Preview commit:** `30870ae90321438db165f0b50f187f9d288c7d65` (viewport-capture correction)  
**Workflow:** [FYNX Phase 1 Visual Evidence — run 48389632312](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48389632312)  
**Artifact:** [Download 10 rendered screenshots](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48389632312/artifacts/16328990480)  
**Artifact name:** `fynx-phase1-visual-preview-30870ae90321438db165f0b50f187f9d288c7d65`  
**Artifact size:** 533,973 bytes · **Retention:** 30 days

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

The Playwright workflow completed successfully on `phase1/visual-preview-evidence` at commit `30870ae90321438db165f0b50f187f9d288c7d65` (run `48389632312`) and:
- rendered and uploaded exactly 10 PNG screenshots;
- captured the actual viewport (`fullPage: false`) and asserted the PNG header dimensions; all five phone images are exactly 390×844 pixels and all five desktop images are exactly 1440×1000 pixels;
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

The prototype branch is separate from `appjet` and was not merged into `main`. The earlier artifact from run `48375551298` used full-page captures and did not consistently match the declared viewport dimensions; it is superseded by this exact-viewport artifact. The current artifact is temporary, expires on 2027-01-08, and should be retained before then if long-term evidence is required.

**P1-004 remains PARTIAL.** The written 59-screen specifications are complete and five tab-level surfaces have actual browser-rendered evidence. Native critical-journey rendering, Project Owner visual acceptance, hardware measurement and screen-reader validation remain open.
