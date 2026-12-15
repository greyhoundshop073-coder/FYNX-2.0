# P1-004-C — Design System and Screen Specification Reconciliation

**Task:** P1-004 — Complete screen specifications and design system (closure attempt)
**Branch:** `appjet`
**Status:** **PARTIAL** — reconciled and strengthened; three acceptance elements remain open for evidence reasons (§7)
**Supersedes:** nothing. This document reconciles `P1-004-A-DESIGN-SYSTEM.md` and `P1-004-B-SCREEN-SPECIFICATIONS.md`; it does not replace them.
**Canonical authority:** `docs/FYNX_DESIGN_SYSTEM.md`, `docs/FYNX_UI_NAVIGATION_INTERACTION_RULES.md`, DEC-010 (five tabs), DEC-030 (Marketplace placement), DEC-020 (financial gating).

---

## 1. Measured audit of the existing screen specifications

The audit was executed against `P1-004-B-SCREEN-SPECIFICATIONS.md`, splitting the file on level-3 headings and
testing each screen section for the presence of the nine required elements. The result is recorded exactly as
measured, including the parts that reflect badly on the document.

```
screens (level-3 sections):        59
sections missing "purpose":        46
sections missing "entry":          51
sections missing "action":         32
sections missing "state":           5
sections missing "loading":        19
sections missing "error":          18
sections missing "empty":          26
sections missing "back":           39
sections missing "accessib":       58
```

**What this means, stated plainly.** The 59 screens were written to a *content and hierarchy* template, not to
the canonical nine-element template. The screens are not empty — each has a title, a route code, section
ordering and primary actions in prose — but 58 of 59 do not state accessibility requirements, 51 do not state
an entry point, and 39 do not state back behaviour. Reading the file, a Phase 2 engineer would have to infer
those from the route registry. That is exactly the guessing Phase 1 exists to prevent, so it is a real defect
and not a formatting nit.

**Resolution chosen, and why.** Repeating nine headings inside 59 sections would add ~530 near-identical
paragraphs and make the document worse. Instead the requirement is made *universal and binding* (§2), with a
per-screen class matrix (§5) that states only what varies: entry, back target class, applicable states and
accessibility class. Every screen is then covered by U-1…U-10 plus one matrix row. This is a deliberate
deviation from the letter of the canonical template; it is recorded here so the Project Lead can reject it.

**Resolution executed — `P1-004-D-SCREEN-COMPLETION-ADDENDUM.md`.** The deviation above was reviewed and
superseded by explicit per-screen data. A second measurement of `P1-004-B` against the eleven-field template
found: `Purpose` on 13 of 59 screens, `Role/auth` 4, `Section order` 42, `Data source` 12, `Actions` 7,
`Regions` 4, `States` 50, `Layout` 7, `A11y` 13, `Acceptance` 57. The addendum now supplies role/authorization,
primary actions, data source, accessibility obligations and Back behaviour for **all 59 screens** with values
specific to each screen — not repeated boilerplate — and is declared normative, with inline text winning on any
conflict. `scripts/phase1_validate.py` asserts addendum coverage of all 59 IDs, six populated fields per row and
consistency of the screen count between `P1-004-B` and `P1-004-D` (`screen-addendum-covers-all`,
`screen-addendum-rows-complete`, `screen-count-consistent`, `screen-spec-links-addendum`).

The written specification gap is closed by the normative addendum, and limited rendered evidence now exists:
`P1-004-E` records a static browser preview of the five primary tab surfaces, with 10 Playwright screenshots
captured at the actual 390×844 and 1440×1000 viewports. This does not render the remaining 54 screens or
critical journeys, and it is not a native app build, physical-device measurement or screen-reader pass. No
token value here is presented as device-verified.

---

## 2. Universal screen requirements (binding, U-1 … U-10)

Every one of the 59 screens must satisfy all ten. A screen specification that contradicts any of these is
defective regardless of what else it says.

| ID | Requirement |
|---|---|
| **U-1** | **Purpose** — one sentence naming the job the screen does for a named persona. No screen exists for navigation alone. |
| **U-2** | **Entry** — every entry is a route in `P1-003-ROUTE-REGISTRY.md`. No screen may be reachable only by an unspecified gesture. |
| **U-3** | **Content hierarchy** — sections render in the order specified in the screen's own section list; the primary object (feed item, product, conversation, form) is the first focusable element after the header. |
| **U-4** | **Primary and secondary actions** — at most one primary action per screen, always visually dominant (filled `graphite-900` or `jade-600` per §3). Destructive actions are never primary and always require confirmation. |
| **U-5** | **Loading** — a skeleton matching the final layout after 200 ms; never a bare spinner for list content. |
| **U-6** | **Empty / error / offline** — each state has its own copy, its own recovery action and its own accessibility announcement. An error state must offer retry; an offline state must state what is queued locally. |
| **U-7** | **Disabled (gated) state** — GATED routes normally resolve to an explanatory state with a reason. Wallet routes ME-009..014 are the DEC-046 exception: all R1 entry points and Wallet-specific screens are hidden; direct links return a generic unavailable response. No Wallet placeholder, balance or ledger is rendered. |
| **U-8** | **Back behaviour** — system Back, predictive Back and the header Back control all resolve to the same parent route named in `P1-003` §7. A sheet dismisses before the screen pops. |
| **U-9** | **Accessibility** — every interactive element has an accessible name; focus order follows visual order; touch targets ≥ 44×44 logical px; text scales to 200 % without clipping or overlap; state changes are announced; motion respects reduced-motion. |
| **U-10** | **Localisation** — no text baked into images; layouts tolerate +40 % string expansion for Hausa/Igbo/Yoruba; numerals and currency follow the locale rules in `P1-001-MARKET-AND-CURRENCY-DECISION.md`. |

---

## 3. Computed contrast evidence (measured, not asserted)

The palette in `P1-004-A` was checked against WCAG 2.2 contrast minima using the standard relative-luminance
formula. These are computed values from the actual hex tokens, not estimates.

| Pair | Ratio | Required | Result |
|---|---|---|---|
| primary text `graphite-900` `#101317` on `pearl-100` base `#F7F6F4` | **17.24:1** | 4.5 | PASS |
| primary text `graphite-900` on `pearl-000` card `#FFFFFF` | **18.62:1** | 4.5 | PASS |
| secondary text `graphite-700` `#5A6068` on `pearl-050` `#FBFAF8` | **6.09:1** | 4.5 | PASS |
| secondary text `graphite-700` on `pearl-000` | **6.35:1** | 4.5 | PASS |
| tertiary text `graphite-600` `#767D86` on `pearl-000` (large text only) | **4.16:1** | 3.0 | PASS |
| **placeholder `pearl-400` `#B4AFA8` on `pearl-000`** | **2.18:1** | 4.5 | **FAIL** |
| accent/link `jade-600` `#1F6F5C` on `pearl-000` | **6.02:1** | 4.5 | PASS |
| accent/link `jade-600` on `pearl-100` | **5.58:1** | 4.5 | PASS |
| white on `jade-600` button fill | **6.02:1** | 4.5 | PASS |
| white on `graphite-900` primary button fill | **18.62:1** | 4.5 | PASS |
| control border `graphite-500` `#8F8B85` on `pearl-100` | **3.14:1** | 3.0 | PASS |
| **hairline `pearl-200` `#E7E4E0` on `pearl-000`** | **1.27:1** | 3.0 | **FAIL** |

### 3.1 Two defects found, and the rules that correct them

1. **Placeholder text fails at 2.18:1.** `P1-004-A` §2.6 assigned `pearl-400` to placeholder text. Placeholder
   text is text: it must meet 4.5:1. **Correction (specified):** placeholder text uses `graphite-700`
   (6.35:1 on white, 6.09:1 on `pearl-050`). `pearl-400` is restricted to non-text decoration — disabled fills
   and dividers only. Where a design genuinely needs a lighter placeholder, the input must carry a visible
   persistent label so the hint is never the only cue.
2. **`pearl-200` hairline fails 3:1 at 1.27:1.** As a *decorative* divider this is permitted, but the token was
   also described as usable for control borders, where WCAG 1.4.11 requires 3:1. **Correction (specified):**
   `pearl-200` is decorative only — card separators and section rules. **Every interactive control boundary
   must use `graphite-500` (3.14:1) or darker.** Input fields, buttons, chips, toggles and focus rings may not
   use `pearl-200` as their boundary.

Both corrections are *specification decisions*, not measurements of a rendered surface. They are derived from
the tokens themselves, so they are reproducible by anyone running the formula in §3.

---

## 4. Token status: specified vs requiring measurement

| Element | Status | Basis |
|---|---|---|
| Spacing scale, radii, colour tokens, contrast pairs | **SPECIFIED** | Design decision + computed contrast (§3) |
| Type scale ratios and line heights | **SPECIFIED** | Design decision; not device-rendered |
| Touch target 44×44 px minimum | **SPECIFIED** | U-9; platform guideline value |
| Breakpoints (compact / standard / large) | **SPECIFIED** | Design decision |
| Motion durations and reduced-motion behaviour | **SPECIFIED** | Design decision |
| **Font rendering, optical alignment and truncation on real hardware** | **REQUIRES DEVICE MEASUREMENT** | Depends on OS font stack and DPI |
| **Blur/backdrop-filter cost on the mirror-glass surface** | **REQUIRES DEVICE MEASUREMENT** | GPU-dependent; unmeasurable in a document |
| **Elevation/shadow perception on OLED vs LCD** | **REQUIRES DEVICE MEASUREMENT** | Panel-dependent |
| **Safe-area and notch insets** | **REQUIRES DEVICE MEASUREMENT** | Device-specific |
| **Screen-reader traversal order and announcement wording** | **REQUIRES DEVICE MEASUREMENT** | Needs TalkBack/VoiceOver |
| **Dark theme surface ramp** | **REQUIRES PROJECT OWNER APPROVAL (OD-39)** | Appearance is a deferred decision; no dark palette is approved |

**No value in this section is presented as device-measured.** A static five-tab browser preview and 10
viewport-verified screenshots are documented in `P1-004-E`; they provide visual reference evidence only.
The OPPO A5 CPH2727 named in the assignment has not been used, and no native preview build or screen-reader
pass exists.

---

## 5. Screen class matrix — all 59 screens

Class determines which of U-1…U-10 dominate and what Back means. Entry is the screen's own route unless a
different parent is named in `P1-003`.

| # | Screen | Code | Class | Entry | Back resolves to |
|---|---|---|---|---|---|
| 1 | Splash and session restore | `AUTH-SPLASH` | auth-gate | app launch | none (no Back; session decides) |
| 2 | Welcome / onboarding | `AUTH-WELCOME` | auth | launch, signed out | exit app |
| 3 | Sign up | `AUTH-SIGNUP` | auth | Welcome | Welcome |
| 4 | Verify code | `AUTH-VERIFY` | auth | Sign up | Sign up |
| 5 | Sign in | `AUTH-LOGIN` | auth | Welcome | Welcome |
| 6 | Password recovery | `AUTH-RECOVER` | auth | Sign in | Sign in |
| 7 | Profile setup | `AUTH-PROFILE-SETUP` | auth | Verify code | Verify code |
| 8 | Home feed | `HOME-FEED` | tab root | Home tab | previous tab; never another tab's stack |
| 9 | Home search entry | `HOME-SEARCH-ENTRY` | stack | Home header | Home feed |
| 10 | Discover hub | `DISC-HUB` | tab root | Discover tab | previous tab |
| 11 | Discover — people | `DISC-PEOPLE` | stack | Discover hub | Discover hub |
| 12 | Discover — trends | `DISC-TRENDS` | stack | Discover hub | Discover hub |
| 13 | Post detail | `HOME-POST` | stack | feed item, notification, share link | originating tab stack root |
| 14 | Comments sheet | `HOME-POST-COMMENTS` | sheet | Post detail | dismiss sheet → Post detail |
| 15 | Short video feed | `DISC-VIDEO` | stack | Discover hub, feed video | Discover hub |
| 16 | Marketplace home | `MKT-HOME` | stack | Discover hub (DEC-030) | Discover hub |
| 17 | Category browse | `MKT-CATEGORY` | stack | Marketplace home | Marketplace home |
| 18 | Search results | `MKT-SEARCH` | stack | Marketplace home, Home search | originating screen |
| 19 | Product detail | `MKT-PRODUCT` | stack | card, shop, chat, deep link | originating screen |
| 20 | Shop storefront | `MKT-SHOP` | stack | product, profile, deep link | originating screen |
| 21 | Seller Centre overview | `MKT-SELLER-CENTRE` | stack | Marketplace (DEC-030) | Marketplace home |
| 22 | Seller listings | `MKT-SELLER-LISTINGS` | stack | Seller Centre | Seller Centre |
| 23 | Listing editor | `MKT-SELLER-LISTING-EDIT` | stack | Seller listings | Seller listings; unsaved-changes confirm |
| 24 | Seller orders | `MKT-SELLER-ORDERS` | stack **GATED** | Seller Centre | Seller Centre |
| 25 | Seller onboarding | `MKT-SELLER-ONBOARD` | stack | Seller Centre, sell prompt | Seller Centre |
| 26 | Saved items | `MKT-SAVED` | stack | Me, product save | originating screen |
| 27 | Cart | `MKT-CART` | stack **GATED** | Home bag, product | originating screen |
| 28 | Checkout | `MKT-CHECKOUT` | stack **GATED** | Cart | Cart; gated notice if payment unavailable |
| 29 | Order detail | `MKT-ORDER` | stack **GATED** | Orders list, notification | Orders list |
| 30 | Create — capture/compose | `CRT-COMPOSE` | tab root | Create tab | previous tab; draft preserved |
| 31 | Create — edit/publish | `CRT-PUBLISH` | stack | Compose | Compose; unsaved confirm |
| 32 | Drafts | `CRT-DRAFTS` | stack | Compose, Create menu | Compose |
| 33 | Conversation list | `MSG-LIST` | tab root | Messages tab | previous tab |
| 34 | Conversation | `MSG-THREAD` | stack | list, notification, deep link | conversation list |
| 35 | Message requests | `MSG-REQUESTS` | stack **R2** | Messages header | conversation list |
| 36 | New message | `MSG-NEW` | stack | Messages header | conversation list |
| 37 | Me — profile hub | `ME-HUB` | tab root | Me tab | previous tab |
| 38 | Own profile | `ME-PROFILE` | stack | Me hub | Me hub |
| 39 | Edit profile | `ME-EDIT` | stack | Own profile | Own profile; unsaved confirm |
| 40 | Settings | `ME-SETTINGS` | stack | Me hub | Me hub |
| 41 | Privacy settings | `ME-PRIVACY` | stack | Settings | Settings |
| 42 | Notification settings | `ME-NOTIFICATIONS` | stack | Settings | Settings |
| 43 | Account security | `ME-SECURITY` | stack | Settings | Settings |
| 44 | Blocked accounts | `ME-BLOCKED` | stack | Privacy settings | Privacy settings |
| 45 | Appearance | `ME-SETTINGS-APPEARANCE` | stack **R2 (OD-39)** | Settings | Settings |
| 46 | Language | `ME-LANGUAGE` | stack | Settings | Settings |
| 47 | Notifications centre | `NTF-CENTRE` | stack | Home bell, push | originating tab |
| 48 | AI Assistant | `AI-ASSISTANT` | stack | Home AI card, Discover | originating screen |
| 49 | Wallet | `WAL-HOME` | stack **GATED — hidden in R1** | No R1 entry | Generic unavailable response |
| 50 | Wallet activity | `WAL-ACTIVITY` | stack **GATED — hidden in R1** | No R1 entry | Generic unavailable response |
| 51 | Business profile | `BUS-PROFILE` | stack | profile link, product | originating screen |
| 52 | Identity and role switch | `ME-IDENTITIES` | stack | Me hub, business profile | Me hub |
| 53 | Report flow | `SAF-REPORT` | modal | any content overflow | dismiss → originating screen |
| 54 | Moderation queue | `ADM-MODERATION` | admin | admin entry, role-gated | admin home |
| 55 | Admin — user detail | `ADM-USER` | admin | moderation queue | moderation queue |
| 56 | Admin — audit log | `ADM-AUDIT` | admin | admin home | admin home |
| 57 | Legal and policy reader | `GLO-LEGAL` | stack | Settings, consent, footer | originating screen |
| 58 | Delete account | `ME-DELETE` | stack | Settings, Account security | Settings; re-auth required |
| 59 | Error / not-found / offline shell | `GLO-ERROR` | shell | any failed route | last valid route, else Home |

**Count check:** 59 rows, matching the 59 level-3 sections measured in §1.

---

## 6. Required destinations confirmed present

| Requirement | Screens | Confirmed |
|---|---|---|
| Five-tab shell (DEC-010) | `HOME-FEED`, `DISC-HUB`, `CRT-COMPOSE`, `MSG-LIST`, `ME-HUB` | Yes — exactly five tab roots, no sixth |
| Marketplace inside Discover, not a tab (DEC-030) | `MKT-HOME` entered from `DISC-HUB` | Yes |
| Seller Centre inside Marketplace (DEC-030) | `MKT-SELLER-CENTRE` ← Marketplace | Yes |
| AI represented | `AI-ASSISTANT` + contextual entries | Yes |
| Messages complete | `MSG-LIST`, `MSG-THREAD`, `MSG-REQUESTS`, `MSG-NEW` | Yes |
| Create Studio | `CRT-COMPOSE`, `CRT-PUBLISH`, `CRT-DRAFTS` | Yes |
| Gated commerce and finance not presented as live | `MKT-CART`, `MKT-CHECKOUT`, `MKT-ORDER`, `MKT-SELLER-ORDERS`, `WAL-HOME`, `WAL-ACTIVITY` marked GATED; Wallet screens hidden in R1 | Yes — U-7 and DEC-046 apply |

The gated screens are specified with their server-enforced gate behaviour. Wallet is stricter: no Wallet screen,
zero-balance placeholder or active entry point is shown in R1. No screen displays an enabled purchase or
financial action while DEC-020/DEC-046 gating stands.

---

## 7. Why P1-004 remains PARTIAL

| Acceptance element | State | What would close it |
|---|---|---|
| Design system specified | DONE | — |
| 59 screens specified with hierarchy and actions | DONE | — |
| Per-screen role/auth, actions, data source, a11y and Back for all 59 | DONE — `P1-004-D`, machine-checked | — |
| Universal requirements binding on every screen | DONE (§2) | — |
| Contrast verified by computation | DONE (§3), 2 defects corrected | — |
| **Static browser preview** | **PARTIAL — 5 primary tab surfaces rendered at 390×844 and 1440×1000; 10 screenshots archived** | Full native/59-screen journey rendering and Project Owner visual review |
| **Native 59-screen rendering** | **NOT PRODUCED** | Approved native preview build and critical-journey review |
| **Tokens measured on hardware** | **NOT MEASURED** | Authorise device pass on OPPO A5 CPH2727 |
| **Dark theme** | **NOT APPROVED (OD-39)** | Project Owner decision |
| **Screen-reader pass** | **NOT RUN** | Requires rendered UI |

P1-004 is therefore **PARTIAL**. The isolated static preview is evidence for five tab-level surfaces only; it is not the 59-screen native product, a screen-reader pass or device validation. Remaining closure requires full critical-journey visual review, hardware measurement and the Owner decision on dark theme.
