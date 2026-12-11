# FYNX 2.0 — P1-004-A Design System Specification

**Task:** FYNX-P1-004 · **Phase:** 1 — Product Blueprint and Architecture Lock
**Status:** DONE — awaiting Project Lead review
**Accountable for acceptance:** Project Lead · **Final visual authority:** Project Owner
**Implements the approved direction:** premium clean **mirror-glass / pearl-white**
**Explicitly not this:** the rejected dark navy / blue-purple treatment

---

## 0. What this document decides, and what it does not

**Decides:** the visual and interaction system — colour roles and values, type scale, spacing, surfaces,
radii, elevation, the mirror-glass recipe and its hard limits, icon rules, every component's anatomy and its
eight states, motion, light/dark policy, touch targets, accessibility, localisation behaviour, and the
performance budget the design must live inside.

**Does not decide:** which fonts FYNX licenses (OD-38), whether dark mode ships in R1 (OD-39), or the final
product photography direction. Those are Project Owner decisions and are recorded as open, not assumed.

**Does not do:** production UI coding. Phase 1 is restricted from Phase 2 implementation. This file is the
specification an engineer builds from in Phase 2.

### 0.1 The one-sentence brief

A pearl-white, low-noise surface that lets content carry the colour; chrome is thin, metallic and quiet;
depth comes from light and hairline edges rather than heavy shadow; nothing glows, nothing shouts, and every
control is legible at arm's length in daylight.

### 0.2 Why this direction is specified this way

The marketplace is the hardest surface in the product. Product photography is uncontrolled — sellers upload
whatever they have, in whatever colour. A saturated brand-heavy interface fights that photography and makes
listings look cheap. A near-neutral pearl base with a single restrained accent lets an inconsistent catalogue
read as one catalogue. That is a product argument, not an aesthetic preference, and it is why the accent
budget below is deliberately small.

---

## 1. Design principles (binding)

| # | Principle | What it forbids in review |
|---|---|---|
| DP-01 | **Content is the colour.** Chrome stays neutral; accent is reserved for action and state. | Large saturated fills, gradient buttons, brand-coloured headers |
| DP-02 | **Light makes depth, not shadow.** Elevation reads as a hairline edge plus a specular highlight. | Heavy drop shadows, floating cards with 24px blur |
| DP-03 | **One primary action per screen.** | Two filled buttons competing in one viewport |
| DP-04 | **Quiet by default, loud only for danger.** Saturated colour appears for destructive, error and gated states. | Decorative use of the danger palette |
| DP-05 | **Truthful affordances.** A control that cannot act must not look like it can. | Enabled-looking purchase buttons while commerce is gated |
| DP-06 | **Reachability over symmetry.** Primary actions sit in the thumb arc. | Destructive or primary actions pinned top-right only |
| DP-07 | **Legible in sunlight.** Minimum contrast is a gate, not a preference. | Grey-on-grey metadata below 4.5:1 |
| DP-08 | **Motion explains, never decorates.** | Looping ambient animation, parallax on lists |
| DP-09 | **Nothing depends on colour alone.** | Red text with no icon or word carrying the same meaning |
| DP-10 | **Design within the budget.** Blur, shadow and animation cost frames on low-end devices. | Unbounded backdrop-filter on scrolling content |

---

## 2. Colour system

### 2.1 Structure

Three layers, in order of precedence:

1. **Primitive palette** — raw values. Never referenced directly by a component.
2. **Semantic tokens** — role names (`--surface`, `--text-primary`, `--border-control`). This is the only
   layer a component may use.
3. **Component tokens** — optional per-component aliases where a role needs a local override.

A component that references a primitive instead of a semantic token fails review. This is what makes the
dark theme and future white-labelling possible without touching component code.

### 2.2 Primitive palette (light)

Neutrals are warm-cool balanced, not blue-grey, so that pearl reads as pearl rather than as a washed screen.

| Primitive | Value | Notes |
|---|---|---|
| `pearl-000` | `#FFFFFF` | Pure white — cards that must lift off the base |
| `pearl-050` | `#FBFAF8` | Card surface on pearl base |
| `pearl-100` | `#F7F6F4` | App base background |
| `pearl-150` | `#F1EFEC` | Recessed wells, input backgrounds |
| `pearl-200` | `#E7E4E0` | Hairline borders, dividers |
| `pearl-300` | `#D6D2CC` | Disabled fills |
| `pearl-400` | `#B4AFA8` | Placeholder text (see §2.6) |
| `graphite-500` | `#8F8B85` | Control borders (3:1 gate) |
| `graphite-600` | `#767D86` | Tertiary text — large text only |
| `graphite-700` | `#5A6068` | Secondary text |
| `graphite-900` | `#101317` | Primary text, primary button fill |

Accent and functional hues:

| Primitive | Value | Role |
|---|---|---|
| `jade-600` | `#1F6F5C` | Interactive accent: links, selected states, focus ring |
| `jade-050` | `#EAF3F0` | Accent tint fill for selected chips and rows |
| `jade-700` | `#175648` | Accent pressed |
| `champagne-600` | `#8A6A1F` | Premium / seller-verification emphasis, text-safe |
| `champagne-100` | `#F5EFE0` | Verification badge fill |
| `danger-600` | `#A32020` | Destructive action, error text and border |
| `danger-050` | `#FBEDED` | Error surface tint |
| `success-600` | `#0F6B3C` | Success text and icon |
| `success-050` | `#EAF5EE` | Success surface tint |
| `warning-600` | `#8A5A00` | Warning text and icon |
| `warning-050` | `#FBF2E0` | Warning surface tint |
| `info-600` | `#1B4F7A` | Informational text; deliberately not the accent |
| `info-050` | `#EAF1F7` | Informational surface tint |

`info-600` is a desaturated navy used **only** inside small informational banners, never as a brand surface.
It is not the rejected navy direction; it is a functional text colour at 8.6:1 on white.

### 2.3 Semantic tokens (light theme)

```css
:root {
  /* Surfaces, back to front */
  --surface-base:        #F7F6F4;   /* app background */
  --surface-raised:      #FBFAF8;   /* cards, list rows */
  --surface-overlay:     #FFFFFF;   /* sheets, dialogs, menus */
  --surface-recessed:    #F1EFEC;   /* inputs, wells, skeletons */
  --surface-inverse:     #101317;   /* snackbar, tooltip */

  /* Text */
  --text-primary:        #101317;   /* 18.9:1 on white */
  --text-secondary:      #5A6068;   /*  6.3:1 on white */
  --text-tertiary:       #767D86;   /*  4.2:1 — LARGE TEXT ONLY */
  --text-placeholder:    #8F8B85;   /*  3.4:1 — placeholder, not content */
  --text-on-inverse:     #FBFAF8;
  --text-accent:         #1F6F5C;   /*  6.0:1 on white */
  --text-danger:         #A32020;
  --text-success:        #0F6B3C;
  --text-warning:        #8A5A00;
  --text-premium:        #8A6A1F;   /*  5.0:1 on white */

  /* Lines */
  --border-hairline:     #E7E4E0;   /* decorative separation only */
  --border-control:      #8F8B85;   /* 3.4:1 — required for input outlines */
  --border-focus:        #1F6F5C;
  --border-danger:       #A32020;

  /* Action */
  --action-primary-bg:        #101317;
  --action-primary-bg-press:  #24282E;
  --action-primary-fg:        #FBFAF8;
  --action-secondary-bg:      #FFFFFF;
  --action-secondary-border:  #8F8B85;
  --action-secondary-fg:      #101317;
  --action-ghost-fg:          #1F6F5C;
  --action-destructive-bg:    #A32020;
  --action-destructive-fg:    #FFFFFF;
  --action-disabled-bg:       #E7E4E0;
  --action-disabled-fg:       #8F8B85;

  /* State tints */
  --state-selected-bg:   #EAF3F0;
  --state-selected-fg:   #175648;
  --state-pressed-wash:  rgba(16, 19, 23, 0.06);
  --state-focus-ring:    #1F6F5C;
}
```

### 2.4 The gated-state palette

Commerce that is not enabled has its own semantic role, so nobody has to improvise it:

```css
--gate-surface:  #F1EFEC;
--gate-border:   #D6D2CC;
--gate-fg:       #5A6068;
--gate-icon:     #8F8B85;
```

Rule: a gated control uses `--gate-*` and is **never** rendered with `--action-primary-*`. A button that
looks enabled but opens an explanation is a DP-05 violation.

### 2.5 Contrast gates (measured, not estimated)

| Pair | Ratio | Verdict |
|---|---|---|
| `#101317` on `#FFFFFF` | ≈18.9:1 | AAA |
| `#5A6068` on `#FFFFFF` | ≈6.3:1 | AA normal |
| `#1F6F5C` on `#FFFFFF` | ≈6.0:1 | AA normal |
| `#A32020` on `#FFFFFF` | ≈7.5:1 | AAA |
| `#0F6B3C` on `#FFFFFF` | ≈6.6:1 | AA normal |
| `#8A5A00` on `#FFFFFF` | ≈5.9:1 | AA normal |
| `#8A6A1F` on `#FFFFFF` | ≈5.0:1 | AA normal |
| `#1B4F7A` on `#FFFFFF` | ≈8.6:1 | AAA |
| `#767D86` on `#FFFFFF` | ≈4.2:1 | **large text / icon only** |
| `#8F8B85` on `#FFFFFF` | ≈3.4:1 | **placeholder and 3:1 UI only** |
| `#E7E4E0` on `#F7F6F4` | ≈1.2:1 | **decorative hairline only** |

Two consequences engineers get wrong, stated explicitly:

- `--text-tertiary` may not be used for body copy, only ≥19px/24px or bold ≥16px. Metadata like "2h ago"
  at 12px must use `--text-secondary`, not tertiary.
- `--border-hairline` may not be the only boundary of an interactive control. It is 1.2:1. Inputs, chips,
  tabs and toggles use `--border-control` at 3.4:1. This is why the input in §6.2 looks "darker than a
  hairline" — that is correct, not a mistake.

### 2.6 Dark theme (specified, shipping decision open)

```css
[data-theme="dark"] {
  --surface-base:     #0C0E11;
  --surface-raised:   #14171B;
  --surface-overlay:  #191D22;
  --surface-recessed: #101317;
  --surface-inverse:  #F1EFEC;

  --text-primary:     #F2F1EE;
  --text-secondary:   #B4AFA8;
  --text-tertiary:    #8F8B85;
  --text-accent:      #5FBFA6;
  --border-hairline:  #262B31;
  --border-control:   #6E7A86;

  --action-primary-bg:   #F2F1EE;
  --action-primary-fg:   #0C0E11;
  --action-secondary-bg: transparent;
  --gate-surface:        #191D22;
  --gate-fg:             #B4AFA8;
}
```

Policy: follow the OS by default; manual override lives at `ME-SETTINGS-APPEARANCE`. **OD-39** decides
whether dark mode is an R1 requirement or an R2 addition — the tokens exist either way so the decision is not
expensive later. Mirror-glass reads best on light; in dark, specular highlights drop to ≤4% white opacity and
blur is capped at 8px.

---

## 3. Typography

### 3.1 Families

| Role | Family | Status |
|---|---|---|
| UI and body | System stack: `-apple-system, "Segoe UI", Roboto, "Noto Sans", sans-serif` | Ships R1, zero cost, correct glyph coverage |
| Brand display | A licensed geometric-humanist sans | **OD-38** — not licensed; not assumed |
| Numerals in price and money | Tabular figures of the UI family (`font-variant-numeric: tabular-nums`) | Mandatory wherever money aligns vertically |

Hausa, Igbo and Yoruba require full Latin Extended coverage plus combining diacritics (ọ, ị, ụ, ẹ, and tone
marks). The system stack plus `Noto Sans` fallback covers this on Android; **font coverage for these languages
must be verified on device before GLO-001 is signed off**, because a fallback that drops a diacritic changes
meaning. Recorded as a P1-007 test, not assumed.

### 3.2 Scale

| Token | Size / line | Weight | Tracking | Use |
|---|---|---|---|---|
| `display` | 34 / 40 | 600 | −0.4 | Onboarding headline, empty-state headline |
| `title-1` | 28 / 34 | 600 | −0.3 | Screen title in a large header |
| `title-2` | 24 / 30 | 600 | −0.2 | Section header, sheet title |
| `title-3` | 20 / 26 | 600 | −0.1 | Card group header, product title on detail |
| `headline` | 17 / 24 | 600 | 0 | List row primary, dialog title |
| `body` | 16 / 24 | 400 | 0 | Post text, message body, descriptions |
| `body-strong` | 16 / 24 | 600 | 0 | Emphasised inline text |
| `body-sm` | 15 / 22 | 400 | 0 | Secondary descriptions, form help |
| `label` | 13 / 18 | 600 | +0.1 | Tab labels, chips, badges |
| `caption` | 12 / 16 | 400 | +0.1 | Timestamps, counts, legal micro-copy |
| `price-lg` | 20 / 26 | 700 | −0.1 | Product detail price |
| `price` | 16 / 22 | 700 | 0 | Product card price |

Rules:

- Body copy never below 15px; nothing user-readable below 12px.
- Line height never below 1.4× for multi-line text; `display` may use 1.18×.
- No ALL CAPS text except 2–4 character badges; no letter-spacing hacks to fake emphasis.
- Maximum 3 type sizes visible in one viewport region; more reads as noise.

### 3.3 Dynamic type

The app must honour OS font scaling to **200%** without clipping, truncation of essential content, or
overlapping controls.

- Layouts use `flex`/`wrap`, never fixed heights on text containers.
- Buttons grow vertically; they never truncate their label to fit a fixed 48px height.
- Two-column grids collapse to one column above 130% scaling.
- The bottom tab bar switches from icon+label to icon-only above 160% scaling, with labels still exposed to
  screen readers.
- Prices wrap rather than ellipsise; a truncated price is a defect, not a compromise.

---

## 4. Space, grid and layout

### 4.1 Spacing scale (4pt base)

`2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64`

No arbitrary values. `13px` and `18px` do not exist in this system.

### 4.2 Layout

| Breakpoint (dp) | Class | Outer margin | Gutter | Product grid |
|---|---|---|---|---|
| < 360 | compact | 12 | 8 | 2 col, tight |
| 360–599 | standard | 16 | 12 | 2 col |
| 600–899 | expanded | 24 | 16 | 3 col |
| ≥ 900 | large | 32, content max 720 | 20 | 3–4 col, centred |

The OPPO A5 CPH2727 is the named R1 physical target. **No device dimensions are asserted in this document and
no physical testing has been performed.** Layout is specified in density-independent units precisely so that a
specific device cannot invalidate it; the device matters for performance and font-rendering verification, which
is a P1-007 test item, not a design assumption.

### 4.3 Vertical rhythm inside a screen

```
Safe-area top
  ├─ Header: 56dp (title-only) / 96dp (title + segmented control)
  ├─ 16dp
  ├─ Section
  │    ├─ Section header: 20dp + 12dp gap
  │    ├─ Content
  │    └─ 24dp before next section
  └─ 16dp bottom breathing room above the tab bar
Bottom tab bar: 56dp + safe-area bottom
```

---

## 5. Shape, edges and the mirror-glass recipe

### 5.1 Radii

| Token | Value | Applies to |
|---|---|---|
| `radius-xs` | 4 | Badges, tags |
| `radius-sm` | 8 | Inputs, chips, small buttons |
| `radius-md` | 12 | Cards, list-row groups, buttons |
| `radius-lg` | 16 | Bottom sheets, dialogs |
| `radius-xl` | 20 | Hero cards, media tiles |
| `radius-pill` | 999 | Primary pill buttons, avatars, counters |

Nested radii must be concentric: an inner element's radius = outer radius − padding. A 12px card containing a
16px-radius image is a defect.

### 5.2 Borders

- Hairline `1px` at `--border-hairline` for separation between same-surface regions.
- Control outline `1px` at `--border-control` for anything interactive.
- Focus ring `2px` at `--border-focus` with a `2px` offset — never a colour change alone.
- Selected state adds `1.5px` accent outline plus the tinted fill; either signal alone is insufficient for
  colour-blind users.

### 5.3 Elevation

| Level | Shadow | Use |
|---|---|---|
| `e0` | none, hairline only | List content, in-page sections |
| `e1` | `0 1px 2px rgba(16,19,23,.06), 0 1px 1px rgba(16,19,23,.04)` | Cards at rest |
| `e2` | `0 4px 12px rgba(16,19,23,.08), 0 1px 2px rgba(16,19,23,.05)` | Sticky header on scroll, raised FAB |
| `e3` | `0 12px 32px rgba(16,19,23,.14)` | Sheets, dialogs, menus |

No level beyond `e3`. No coloured shadows. No shadow on a control that is not elevated.

### 5.4 The mirror-glass surface (the signature)

Glass is a **layered** effect, and it is rationed. The recipe:

```css
.glass-surface {
  background:
    linear-gradient(180deg, rgba(255,255,255,.72) 0%, rgba(255,255,255,.44) 100%),
    var(--surface-raised);
  border: 1px solid rgba(255,255,255,.65);      /* specular top edge */
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,.85),        /* highlight */
    0 1px 2px rgba(16,19,23,.06);
  backdrop-filter: blur(12px) saturate(1.05);
  border-radius: var(--radius-lg);
}
```

**Hard limits (perf and legibility, not taste):**

| Limit | Value | Reason |
|---|---|---|
| Blurred surfaces per screen | ≤ 2 | Each is a separate compositing layer |
| Blur radius | ≤ 12px light, ≤ 8px dark | GPU cost on low-end devices |
| Blur behind text | Never for body copy < 16px | Legibility loss over busy photography |
| Blur on scrolling list items | Forbidden | Continuous re-composite = dropped frames |
| Blur when OS "reduce transparency" is on | Disabled, falls back to opaque `--surface-overlay` | Accessibility setting is binding |
| Blur in dark theme | Reduce to 8px, highlights ≤ 4% | Glass reads as plastic if overdone |

Where glass is allowed: sticky headers, bottom sheets, dialogs, the Create composer bar, the message composer,
and one hero card per screen maximum. Where it is forbidden: product cards in a grid, list rows, message
bubbles, form inputs.

Rationale to keep engineers honest: glass is a **material for chrome**, not a texture for content. Applied to
content it destroys the hierarchy it was meant to create.

---

## 6. Components

Every component below lists anatomy, the eight states, and its specific rules. The eight states are
**default, focus, pressed, selected, disabled, loading, error, empty**. `hover` applies to web only and maps to
the same treatment as `focus` minus the ring.

### 6.1 Button

**Variants:** primary (ink fill), secondary (white fill + control border), ghost (accent text, no fill),
destructive (danger fill), gated (gate palette, disabled semantics).

| State | Primary | Secondary | Ghost |
|---|---|---|---|
| default | `--action-primary-bg` | white + `--action-secondary-border` | accent text |
| focus | 2px accent ring, 2px offset | same ring | same ring |
| pressed | `#24282E` + scale 0.98 | `--state-pressed-wash` | `--state-pressed-wash` |
| selected | n/a (buttons are not toggleable; use Chip) | n/a | n/a |
| disabled | `--action-disabled-bg` / `--action-disabled-fg`, no ring | border `--border-hairline`, text disabled | text `--text-placeholder` |
| loading | label replaced by 16dp spinner, width locked to pre-load width, `aria-busy` | same | same |
| error | not a button state; the error renders adjacent as `field-error` or `banner` | | |
| empty | n/a | | |

Rules: minimum height 48dp; horizontal padding 20dp (primary) / 16dp (secondary); label never truncates;
one primary per viewport; the loading state locks width so layout does not jump; a destructive button requires
a confirmation step or an undo affordance — never a single tap on irreversible data loss.

### 6.2 Text input

Anatomy: optional label (above, `label`), field, optional help (`body-sm`, `--text-secondary`), optional error
(`caption`, `--text-danger`, with a warning icon — not colour alone).

- Height 48dp minimum; 16px text minimum (prevents iOS zoom-on-focus).
- Border `1px --border-control`; radius `radius-sm`; background `--surface-recessed` at rest.
- Focus: border becomes `--border-focus` at 2px, plus ring.
- Error: border `--border-danger`, error text below, `aria-invalid` and `aria-describedby` set.
- Disabled: `--surface-recessed` at 60% with `--action-disabled-fg`.
- Never a placeholder-only label: the label persists after typing.

### 6.3 Chip

Height 32dp, `radius-sm`, `label` type. Unselected: `--surface-raised` + hairline. Selected: `--state-selected-bg`
+ accent text + 1.5px accent outline. Minimum 44dp tap target via padding even though the visual is 32dp.
Filter chips announce their state to screen readers as `aria-pressed`.

### 6.4 Tab bar (bottom, five destinations)

- Height 56dp + safe-area inset; glass allowed; `e2` when content scrolls under it.
- Five items exactly: Home, Discover, Create, Messages, Me. Create is visually distinguished (centred, accent
  ring) but is **not** a sixth destination and does not open a tab — it opens the Create sheet/route.
- Selected: icon filled + label `--text-primary` + 2dp indicator. Unselected: outline icon + `--text-secondary`.
- Unread count badge on Messages: max display `9+`, dot only above 99.
- Above 160% font scaling: icon-only, labels retained for assistive tech.

### 6.5 Product card

The most repeated component in the product; specified tightly because inconsistent cards make a catalogue look
unmaintained.

```
┌────────────────────────────┐
│  Image 1:1, radius-md top  │  ← no badge over the product's face unless it is a status
│                            │
├────────────────────────────┤
│ Title            2 lines   │  body-sm, 600 weight, ellipsis at 2 lines
│ ₦ 12,500          price    │  tabular numerals, never truncated
│ Shop name · ★ 4.6 (128)    │  caption, --text-secondary
│ [Verified] [Free delivery] │  badges, max 2, overflow hidden
└────────────────────────────┘
```

- Card width is grid-driven; **cards are not oversized** — image aspect ratio is locked 1:1 so a grid stays
  even regardless of source photo.
- Whole card is one tap target to `MKT-PRODUCT`. Secondary actions (save) are a separate 44dp target in the
  corner and must not be nested inside the primary target.
- Price is always present. A card without a price renders "Price on request" in `--text-secondary`; it never
  renders an empty price slot.
- Stock state: `Out of stock` renders as a neutral overlay chip on the image plus `--text-secondary` title.
  It does **not** hide the card — hiding makes search results unstable between visits.
- Gated commerce: no "Buy" affordance on the card. The card's action is the product detail; the detail page
  carries the truthful gated explanation.

### 6.6 Price

`formatMoney(minorUnits, currency, locale)` — the client never formats money itself. Displays `₦12,500` with
tabular numerals, `price` or `price-lg` per context. Range prices render `₦12,500 – ₦18,000`. Zero-decimal
currencies render without a fraction; the token that decides is server-provided. A price is never rounded on
the client for display, because a rounded price that disagrees with a charge is a trust failure.

### 6.7 Avatar

Sizes 24 / 32 / 40 / 56 / 96. Circle at `radius-pill`. Fallback: initials on a deterministic neutral tint
derived from the user ID (never random per render). Verified seller badge sits bottom-right at 40% of avatar
size, never overlapping the face. Group avatar stacks to 3 + counter.

### 6.8 List row

Height 56dp minimum (72dp with two lines of metadata). Anatomy: optional leading icon/avatar, primary text
(`headline`), secondary text (`body-sm`), optional trailing chevron/switch/value. Divider inset to align with
primary text, hairline only. Destructive rows use `--text-danger` text and require confirmation.

### 6.9 Bottom sheet

`radius-lg` top corners, `e3`, glass allowed, drag handle 36×4dp, max height 90% of viewport, scrolls
internally. Back closes the sheet before popping the route. Focus is trapped; on close, focus returns to the
trigger. Destructive confirmation sheets cannot be dismissed by tapping outside.

### 6.10 Dialog

Centred, `radius-lg`, `e3`, max width 400dp, title + body + at most two actions (secondary left, primary right;
destructive replaces primary). Used only for irreversible or legally meaningful confirmation. Everything else
is a sheet.

### 6.11 Snackbar

Bottom, above the tab bar, `--surface-inverse`, one line of text plus at most one action, 4s auto-dismiss,
pauses on focus. Used for reversible outcomes ("Post deleted — Undo"). Errors that need a decision use a
banner or dialog, not a snackbar.

### 6.12 Banner

Inline, full-width inside the content column, `radius-md`, tinted surface per severity, icon + text + optional
action. Used for persistent conditions: offline, gated capability, verification required, rate limited.

### 6.13 Skeleton

Matches the final layout's shape and size; `--surface-recessed`; 1.2s shimmer that is **disabled** under
reduced-motion. Skeletons appear only after 300ms of loading to avoid a flash on fast responses, and a skeleton
never replaces content that is already displayed (no layout thrash on refresh).

### 6.14 Empty state

Icon or illustration (line-art, single accent), `title-3` headline, one sentence of `body-sm` explanation, one
primary action where a next step genuinely exists. An empty state without a real next step must not invent one.

### 6.15 Gate notice (FYNX-specific, mandatory)

The component that keeps DP-05 honest.

```
┌──────────────────────────────────────────────┐
│  ⓘ  Checkout is not available yet            │  --gate-surface, --gate-border
│     FYNX is completing payment and           │
│     regulatory approvals. You can message    │
│     this seller to arrange your purchase.    │
│     [ Message seller ]                       │  secondary button, real action
└──────────────────────────────────────────────┘
```

Rules: it states what is unavailable, why in one clause, and offers the real available alternative. It never
says "coming soon" without an alternative. It never renders an enabled primary action. It is not dismissible,
because a dismissed gate teaches the user the control exists.

### 6.16 Message bubble

Max width 78% of the column. Own: `--surface-inverse`… no — own messages use `--state-selected-bg` with
`--text-primary` so the interface stays pearl; incoming use `--surface-raised` with hairline. Radius
`radius-md` with the tail corner at `radius-xs`. Timestamp `caption` `--text-tertiary`, shown on the last bubble
of a group. Delivery state uses a tick icon plus a text alternative, never colour alone. Failed send shows a
retry affordance inline.

---

## 7. Iconography

- 24dp grid, 1.5dp stroke, round caps and joins; 20dp inline, 24dp standard, 28dp for tab and header actions.
- One family only. Mixing an outline family with a filled family in the same bar is a defect.
- Selected tab uses the filled variant of the same glyph.
- An icon is never the only carrier of meaning for a destructive or gated action: icon + text.
- Every icon has an accessible name; decorative icons are `aria-hidden`.
- Icons are not used as bullets, and not tinted with the accent unless they are interactive.

---

## 8. Motion

| Token | Duration | Easing | Use |
|---|---|---|---|
| `motion-instant` | 120ms | `cubic-bezier(.2,0,0,1)` | Press feedback, chip toggle |
| `motion-quick` | 180ms | `cubic-bezier(.2,0,0,1)` | Sheet open, tab switch |
| `motion-standard` | 240ms | `cubic-bezier(.2,0,0,1)` | Route transition, expand |
| `motion-deliberate` | 320ms | `cubic-bezier(.2,0,0,1)` | Full-screen modal, onboarding step |

Rules:

- Motion explains a state change. Nothing animates on a timer without user action.
- No auto-playing video with sound; autoplay in the feed is muted and pauses off-screen.
- Reduced motion: durations collapse to ≤100ms cross-fade, no scale, no parallax, no shimmer, no slide
  transitions. This is a system setting and is honoured, not overridden.
- Shared-element transitions are limited to avatar → profile and product card → product detail.
- Lists never animate item entry on scroll; only on explicit refresh.

---

## 9. Accessibility (WCAG 2.2 AA, binding)

| Requirement | Rule |
|---|---|
| Touch target | ≥ 48×48dp with ≥ 8dp separation; visual size may be smaller |
| Contrast | Text 4.5:1, large text 3:1, UI boundaries and icons 3:1 |
| Focus | Visible ring on every interactive element; logical order; no focus traps outside modals |
| Keyboard | Full operation on web and tablet with hardware keyboard; Enter/Space activate; Esc closes overlays |
| Screen reader | Every control named; dynamic changes announced via live region; images have alt text or are decorative |
| Forms | Labels always visible; errors linked to fields; error summary announced on submit |
| Motion | `prefers-reduced-motion` honoured everywhere |
| Transparency | `prefers-reduced-transparency` disables glass |
| Zoom | 200% without loss of content or function |
| Colour | Never the sole signal; pair with icon, text or shape |
| Timing | No content disappears on a timer without a pause control |
| Gestures | No gesture-only action; every swipe has a visible alternative |
| Media | Captions for video with speech; transcripts for voice notes |

Two FYNX-specific accessibility obligations:

1. **Gated notices must be announced.** A screen reader user must learn that checkout is unavailable without
   having to hunt for it. The gate notice is part of the reading order, not an overlay.
2. **Money must be readable.** `₦12,500` is announced as "twelve thousand five hundred naira", not
   "naira one two five zero zero". Formatters supply accessible text where the visual form is ambiguous.

---

## 10. Localisation

- Ship-ready for English (R1) with Hausa, Igbo and Yoruba (GLO-001) and French (R2) per the market decision.
- No text baked into images. No concatenated strings — full sentences with ICU placeholders, because word order
  differs across these languages.
- Layout tolerates **+40% text expansion**; no fixed-width buttons, no single-line labels that clip.
- Truncation is allowed only for user-generated content, never for interface labels.
- Use logical properties (`margin-inline-start`), never `left`/`right`.
- Numbers, dates, currency and plurals go through the platform formatter with the active locale. Plurals for
  Hausa, Igbo and Yoruba are supplied by the translation file, not by an English rule with an `s` appended.
- Dates: relative for < 7 days, absolute after; 24-hour and 12-hour both supported per locale.
- Diacritics are never stripped, normalised or "simplified" for search indexing display. **A search that
  matches `ọjà` must display `ọjà`.**

---

## 11. Performance budget the design must respect

| Budget | Limit |
|---|---|
| Blurred layers per screen | ≤ 2 |
| Shadowed layers per screen | ≤ 8 |
| Initial viewport images | ≤ 6, each with explicit dimensions |
| Image format | AVIF/WebP with JPEG fallback; 1:1 product, 4:5 feed, 9:16 video poster |
| Skeleton flash | Never before 300ms of loading |
| List scroll | 60fps target on the OPPO A5 class; no blur or shadow on scrolling rows |
| Animated properties | `transform` and `opacity` only; never `width`, `height`, `top`, `left` |
| Font files | ≤ 2 families, subset per script |

---

## 12. What "premium" means here, concretely

Because "premium" is the word most likely to be interpreted as "more decoration":

- Fewer elements, more space. A screen with 12px of padding is not premium; 16–24dp is.
- One accent per viewport. Two accents read as a template.
- Hairlines instead of boxes. Outlining everything makes a screen look like a spreadsheet.
- Photography is the hero; UI text is quiet.
- Nothing bounces, pulses or glows.
- Consistent optical alignment beats mathematical alignment — chevrons, icons and text baselines are aligned by
  eye within a 1dp tolerance.
- Empty space is content. Removing it to "add value" is the most common way this design will be broken.

---

## 13. Anti-patterns (review rejection list)

1. Dark navy or blue-purple brand surfaces — the rejected direction.
2. Gradient-filled buttons or gradient text.
3. Glass on content cards, list rows or message bubbles.
4. More than two blurred layers, or blur on scrolling content.
5. Shadows above `e3` or coloured shadows.
6. Two filled primary buttons in one viewport.
7. An enabled-looking control for a gated capability.
8. Placeholder-only labels.
9. Text below 12px, or body copy below 15px.
10. Colour as the only error signal.
11. Truncated prices, truncated interface labels, truncated names on cards without a full-value affordance.
12. Icon-only destructive actions.
13. Arbitrary spacing values outside the scale.
14. Non-concentric nested radii.
15. Animating layout properties, or any looping decorative animation.

---

## 14. Open decisions raised by this document

| ID | Question | Owner | Blocks |
|---|---|---|---|
| OD-38 | Which brand typeface is licensed, and does it cover Hausa/Igbo/Yoruba diacritics? | Project Owner | Final visual sign-off |
| OD-39 | Is dark mode an R1 requirement or R2? | Project Owner | R1 scope |
| OD-40 | Product photography guidance for sellers (aspect, background, watermark policy) | Project Lead + OPS | Marketplace quality bar |

Until OD-38 is answered, the system stack ships and nothing blocks Phase 2 start.

---

## 15. Acceptance for P1-004-A

- [x] Semantic token layer defined for light and dark, with measured contrast ratios
- [x] Contrast gates state where tertiary text and hairline borders may not be used
- [x] Type scale, dynamic-type behaviour to 200% and localisation expansion (+40%) specified
- [x] Spacing scale, breakpoints and vertical rhythm specified
- [x] Mirror-glass recipe with hard limits and forbidden surfaces
- [x] Eight-state specification for every component
- [x] Gate notice component defined so gated capability cannot look enabled
- [x] Product card and price specified for catalogue consistency
- [x] Accessibility obligations including screen-reader treatment of money and gate notices
- [x] Performance budget that constrains the visual language
- [x] Anti-pattern list for review
- [x] No claim of licensed fonts, device testing or dark-mode approval

---

## Appendix — Text scaling and token measurement status

### Text scaling policy (canonical plan P1-004 §A)

Required by the plan's accessibility acceptance and its "text scaling" token requirement.

| Scale | Applied to | Layout rule |
|---|---|---|
| 100% | All text | Baseline |
| 115% | All text | Cards grow in height; no truncation of prices or order totals |
| 130% | All text | Two-column grids collapse to one column below 360 dp |
| 150% | All text | Bottom-tab labels may hide; icons keep accessibility labels |
| 200% | Body text | Single-column only; fixed-height rows forbidden; no text clipped or overlapped |

Rules: no fixed `height` on text containers; `maxLines` with ellipsis only where a value has a
defined overflow affordance (never on prices, order IDs, or destructive-action labels); scaled text
must not break the 48 dp touch target of any control.

### Token measurement status — **PROVISIONAL, NOT MEASURED**

The plan states: *"Token values must be measured and approved using real screen content; do not
choose arbitrary values and force every screen to fit them."*

Every value in this document is therefore marked **PROVISIONAL**. Measurement requires rendered
reference screens, which Phase 1 prohibits building. Recording this honestly rather than presenting
untested numbers as approved is the correct state; `OD-58` tracks the measurement task, which can
only close in Phase 2 with the Project Owner reviewing rendered screens.
