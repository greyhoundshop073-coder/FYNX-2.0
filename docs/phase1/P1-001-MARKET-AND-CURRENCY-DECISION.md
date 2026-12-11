# FYNX 2.0 — P1-001 Launch Market and Currency Decision Record

**Task:** FYNX-P1-001 · **Phase:** 1 · **Status:** RECOMMENDATION ISSUED — owner decision required
**Decision owners:** OD-01 (launch market), OD-02 (launch currency) — **Project Owner**
**Companions:** `P1-001-OPEN-DECISION-REGISTER.md`, `P1-001-RELEASE-SCOPE-MATRIX.md`

> **Scope warning.** This document makes **engineering and product** recommendations from
> repository evidence. It does **not** make legal, regulatory, tax or provider determinations.
> No Nigerian regulatory position, licence requirement, payment-provider approval or
> store-billing approval is asserted or implied anywhere in this document. Those remain
> gated under CMP-001/CMP-005 with legal and provider input required.

---

## 1. The question

Two owner decisions are open:

- **OD-01:** Which market(s) does Release 1 target?
- **OD-02:** Which currency (or currencies) does Release 1 present and store?

They are coupled: currency follows market, and both constrain localization, timezone,
payment-provider selection and store configuration. Leaving them undecided blocks P1-002
(money display), P1-004 (formatting in screens), P1-005 (data model) and P1-006 (data
transfers).

---

## 2. Evidence available in the repository

| Evidence | Source | What it indicates | Confidence |
|---|---|---|---|
| Hausa, Igbo and Yoruba named as required languages | Assignment §5.9; GLO-002 register entry | West African, specifically Nigerian, user base | **Strong** |
| "Nigerian languages" phrasing in the assignment | Assignment §5.9 | Nigeria as primary market | **Strong** |
| Old FYNX repository audited as Android app with Marketplace, Chat, Friends | `docs/FYNX_OLD_REPOSITORY_AUDIT.md` | Prior product attempted this market | Moderate |
| Payment gating required before any money movement | Assignment §6; CMP-005 | No provider relationship exists yet | Strong (absence of evidence) |
| No legal, regulatory or provider approval documents in repository | Full file listing | Compliance position is genuinely unverified | **Strong** |
| No market or currency decision recorded in the decision log | `docs/FYNX_DECISION_LOG.md` (ends DEC-029) | This is a genuinely open question | Strong |

**Evidence NOT available:** there is no market research document, no competitor analysis,
no user research, no provider correspondence, no app-store configuration and no legal
opinion in the repository. Any market claim beyond "Nigerian languages are required" would
be invented. It is not invented here.

---

## 3. Recommendation — launch market

**Recommendation: Nigeria as the single launch market for Release 1.**

Rationale:

1. **It is the only market the requirements actually name.** Hausa, Igbo and Yoruba are
   Nigerian languages; the requirement set does not name any other market.
2. **A single market keeps the compliance surface honest.** CMP-001 through CMP-010 each
   carry a jurisdiction field. One market means one jurisdiction to evidence instead of
   several simultaneously unverified ones.
3. **Currency, timezone and language decisions become determinate** once the market is
   fixed, which unblocks P1-002/P1-004/P1-005.
4. **Multi-market launch multiplies unverified obligations.** Launching into several
   jurisdictions at once would require legal positions in each before any of them is
   evidenced — a predictable way to ship non-compliant.

**Explicit non-claims:** this recommendation does **not** assert that FYNX may lawfully
operate in Nigeria, that any licence is or is not required, that data-protection
registration is or is not needed, or that any payment model is permissible. Those are
CMP-001/CMP-005 questions requiring legal input, and they remain open.

**Alternative considered — launch in a market with a simpler payments regime first.**
Rejected for R1 because the product requirements, language set and prior product all point
at Nigeria; choosing a different first market would mean building localization for a market
the product was not designed around. Recorded as a valid option for the Project Owner to
choose instead (OD-01).

---

## 4. Recommendation — currency

**Recommendation: Nigerian Naira (NGN) as the single transactional and display currency in
Release 1, stored as integer minor units (kobo) with an explicit currency code.**

Engineering rules that follow, and are binding on P1-002/P1-004/P1-005:

| Rule | Requirement |
|---|---|
| **C1** | Money is stored as an integer count of minor units plus an ISO-4217 currency code. **Never** a floating-point number. |
| **C2** | No arithmetic is performed on formatted strings. Formatting happens at the presentation boundary only. |
| **C3** | Every money-bearing record carries its currency code explicitly, even while only one currency exists. This is what makes a second currency a data change rather than a schema migration. |
| **C4** | NGN has 2 minor digits (kobo). The data model must store the minor-unit exponent per currency rather than hard-coding `100`. |
| **C5** | Rounding is explicit and centralised. Display rounding must never silently change a stored amount. |
| **C6** | Currency formatting follows the user's locale (`GLO-001`), with the currency itself fixed by policy. A user may see `₦` or `NGN` per locale; the underlying amount is identical. |
| **C7** | Timezone: timestamps stored in UTC, displayed in the user's timezone (default `Africa/Lagos`). Handover evidence, order events and notifications all depend on this. |
| **C8** | No exchange-rate conversion exists in R1. There is no multi-currency display, no conversion quote, no FX. |

**Multi-currency is deliberately out of R1 scope.** Adding it later is a bounded change
because of C3/C4; adding it now would introduce FX-rate provenance, rate-freshness and
rounding questions with no user need in a single-market launch.

---

## 5. What this decision unblocks

| Blocked item | Unblocked by |
|---|---|
| Money display in product cards, product detail, wallet, ledger | OD-02 → C1–C6 |
| Date/time display in messages, orders, handover evidence, notifications | OD-01 → C7 |
| Localization coverage targets (which languages, how complete) | OD-01 → OD-23 |
| Payment-provider shortlist (a Nigerian-market provider) | OD-01 (but selection remains gated, OD-15/CMP-005) |
| Store billing classification (Apple/Google, Nigeria storefront) | OD-01 (but determination remains gated under CMP-005) |
| Data-transfer questions in CMP-002/CMP-007 | OD-01 (jurisdiction now determinate; legal answer still required) |

---

## 6. What this decision does NOT unblock

Stated plainly so no one mistakes a market recommendation for a compliance clearance:

- **Payment capability.** Still gated by CMP-005 with provider and legal evidence.
- **Wallet funding, custody, escrow, transfers, payouts.** Still gated.
- **Any regulatory approval claim.** None exists and none is implied.
- **App Store / Google Play readiness.** Store obligations are unverified (CMP-001).
- **Data-protection compliance.** Obligations identified in CMP-002; verification pending legal input (OD-26).
- **Tax treatment.** Not analysed here; belongs to CMP-001 with finance/legal input.

---

## 7. Options table for the Project Owner

| Option | Market | Currency | Assessment |
|---|---|---|---|
| **A (recommended)** | Nigeria only | NGN | Matches all repository evidence; single compliance jurisdiction; unblocks Phase 1 |
| B | Nigeria primary + one secondary market | NGN + second | Requires a second jurisdiction's legal position before launch; localization doubles; not recommended for R1 |
| C | Different single market | That market's currency | Would contradict the required Hausa/Igbo/Yoruba language set; only viable if the language requirement is re-scoped |
| D | Undecided — defer | Defer | Blocks P1-002 money specs, P1-004 formatting and P1-005 data model; not recommended |

**If the Project Owner selects B, C or D,** the affected Phase 1 sections must be revised
before P1-005 is finalised. Option A is assumed for the remainder of Phase 1 documentation
so that work can proceed; every place this assumption is load-bearing is marked with
`[ASSUMES OD-01=A, OD-02=NGN]`.

---

## 8. Traceability

| Decision | Register IDs affected | Phase 1 documents affected |
|---|---|---|
| OD-01 market | GLO-001, GLO-002, CMP-001..010, CMP-005 gate | P1-002 (locale specs), P1-004 (formatting), P1-006 (jurisdiction fields) |
| OD-02 currency | GLO-001, GLO-002, WAL-001, WAL-004, MKT-003, MKT-012 | P1-002 (money contracts), P1-005 (data model C1–C6), P1-004 (display) |
| C7 timezone | GLO-001, MKT-014, NTF-003, SAF-002 | P1-005 (timestamp storage), P1-004 (display) |

---

## 9. Status

- **Recommendation:** issued (Nigeria + NGN).
- **Binding?** No — awaiting Project Owner decision on OD-01 and OD-02.
- **Phase 1 assumption:** Option A applied and marked wherever load-bearing.
- **Reversible?** Yes, cheaply, for everything except the data-model rules C1–C6, which are
  deliberately currency-agnostic so a later change is configuration rather than migration.
