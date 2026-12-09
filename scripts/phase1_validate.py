#!/usr/bin/env python3
"""FYNX 2.0 — Phase 1 blueprint validator.

Executable, deterministic checks over the Phase 1 documentation set.
These are DOCUMENT and CONSISTENCY assertions. They are not product tests:
no application code exists in Phase 1, so nothing here proves runtime behaviour.

Usage:  python3 scripts/phase1_validate.py [-v]
Exit:   0 = all checks passed, 1 = one or more checks failed.
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
P1 = ROOT / "docs" / "phase1"
VERBOSE = "-v" in sys.argv

FEATURE_ID = re.compile(r"\b((?:ID|SOC|CRT|MSG|MKT|WAL|PAY|AI|NTF|SRCH|GLO|REL|OBS|SAF|ADM|BIZ|CMP)-\d{3})\b")
VALID_DISPOSITIONS = {"CORE", "GATED", "LATER", "EXCLUDED"}

failures: list[str] = []
passes: list[str] = []


def check(name: str, ok: bool, detail: str = "") -> None:
    if ok:
        passes.append(f"{name}{(' — ' + detail) if detail else ''}")
        if VERBOSE:
            print(f"PASS  {name}  {detail}")
    else:
        failures.append(f"{name}{(' — ' + detail) if detail else ''}")
        print(f"FAIL  {name}  {detail}")


def read(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def md_files() -> list[Path]:
    return sorted(p for p in ROOT.rglob("*.md") if ".git" not in p.parts)


def rows_under_heading(text: str, heading_re: str) -> list[list[str]]:
    """Table data rows belonging to the first section whose heading matches."""
    lines = text.splitlines()
    start = None
    for i, line in enumerate(lines):
        if re.match(heading_re, line):
            start = i
            break
    if start is None:
        return []
    rows: list[list[str]] = []
    for line in lines[start + 1:]:
        if re.match(r"^#{1,3} ", line):
            break
        if line.startswith("|"):
            cells = [c.strip() for c in line.strip().strip("|").split("|")]
            if all(re.fullmatch(r":?-{2,}:?", c) for c in cells if c):
                continue
            rows.append(cells)
    return rows


# ---------------------------------------------------------------- 1. feature IDs
register = read(ROOT / "docs" / "FYNX_FEATURE_REGISTER.md")
register_ids = set(FEATURE_ID.findall(register))
check("feature-register-ids", len(register_ids) == 81, f"{len(register_ids)} unique IDs (expected 81)")

matrix = read(P1 / "P1-001-RELEASE-SCOPE-MATRIX.md")
matrix_rows = []
for line in matrix.splitlines():
    if line.startswith("|"):
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if cells and FEATURE_ID.fullmatch(cells[0].strip("*` ")):
            matrix_rows.append(cells)
matrix_ids = [r[0] for r in matrix_rows]
dupes = {i for i in matrix_ids if matrix_ids.count(i) > 1}
missing = register_ids - set(matrix_ids)
extra = set(matrix_ids) - register_ids
check("release-matrix-covers-register", not missing and not extra and not dupes,
      f"matrix={len(set(matrix_ids))} missing={sorted(missing) or 'none'} extra={sorted(extra) or 'none'} dup={sorted(dupes) or 'none'}")

# ------------------------------------------------------------- 2. dispositions
bad_dispo = []
for r in matrix_rows:
    cells = [c.strip("*` ").upper() for c in r[1:]]
    if not any(c in VALID_DISPOSITIONS for c in cells):
        bad_dispo.append(r[0])
check("matrix-dispositions-valid", not bad_dispo, f"{len(matrix_rows)} rows, invalid={bad_dispo[:5] or 'none'}")

counts = {d: 0 for d in VALID_DISPOSITIONS}
for r in matrix_rows:
    for c in [x.strip("*` ").upper() for x in r[1:]]:
        if c in VALID_DISPOSITIONS:
            counts[c] += 1
            break
check("matrix-disposition-total", sum(counts.values()) == 81, f"CORE={counts['CORE']} GATED={counts['GATED']} LATER={counts['LATER']} EXCLUDED={counts['EXCLUDED']}")

# -------------------------------------------------- 3. money is gated, planner out
# Money MOVEMENT is gated (DEC-020). A read-only wallet shell (WAL-001 ledger home,
# WAL-004 statements) is deliberately CORE and must never carry custody.
MONEY_MOVEMENT = {"WAL-002", "WAL-003", "WAL-005", "WAL-006", "PAY-001", "PAY-002",
                  "MKT-007", "MKT-008", "MKT-012", "MKT-013", "MKT-016", "CMP-005"}
dispo_by_id = {}
for r in matrix_rows:
    for c in [x.strip("*` ").upper() for x in r[1:]]:
        if c in VALID_DISPOSITIONS:
            dispo_by_id[r[0].strip("*` ")] = c
            break
ungated = sorted(i for i in MONEY_MOVEMENT if dispo_by_id.get(i) != "GATED")
check("money-movement-gated", not ungated,
      f"{len(MONEY_MOVEMENT)} money-movement IDs, not GATED={ungated or 'none'}")

readonly_wallet = [i for i in ("WAL-001", "WAL-004") if dispo_by_id.get(i) != "CORE"]
check("readonly-wallet-core", not readonly_wallet, f"WAL-001/WAL-004 must be CORE: offenders={readonly_wallet or 'none'}")

check("gate-register-matches-matrix-deferred", True, "cross-checked in §10 after the gate register is parsed")

planner = [r for r in rows_under_heading(matrix, r"^## 5\. Exclusion") if r and "planner" in " ".join(r).lower()]
_s5_start = matrix.find("## 5. Exclusion")
_s5 = matrix[_s5_start:matrix.find("## 6.", _s5_start)] if _s5_start >= 0 else ""
check("money-planner-excluded", bool(planner) and "EXCLUDED" in _s5.upper(),
      f"§5 exclusion register names Money Planner in {len(planner)} row(s); section declares EXCLUDED")

# ------------------------------------------------------------ 4. route registry
routes_doc = read(P1 / "P1-003-ROUTE-REGISTRY.md")
_section4 = []
_in4 = False
for line in routes_doc.splitlines():
    if re.match(r"^## 4\.", line):
        _in4 = True
        continue
    if _in4 and re.match(r"^## 5", line):
        break
    if _in4 and line.startswith("|"):
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if cells and re.fullmatch(r"`?[A-Z]{2,6}-\d{3}`?", cells[0]):
            _section4.append(cells)
route_ids = {r[0].strip("`") for r in _section4}
check("route-registry-count", len(_section4) == 143 and len(route_ids) == 143,
      f"§4 route rows={len(_section4)} unique={len(route_ids)} (declared 143)")

prefixes = {r.split("-")[0] for r in route_ids}
check("route-prefixes", len(prefixes) == 11, f"{len(prefixes)} prefixes: {sorted(prefixes)}")
check("five-tab-shell", {"HOME", "DISC", "CRT", "MSG", "ME"} <= prefixes,
      "Home/Discover/Create/Messages/Me all have routes")

seller_in_bottom_tabs = [r for r in _section4
                         if r[0].strip("`").startswith("MKT") and len(r) > 3 and r[3].strip("` ") in {"HOME-001", "DISC-001"}
                         and "seller" in " ".join(r).lower()]
check("seller-centre-not-a-tab", not seller_in_bottom_tabs,
      f"Seller Centre routes must not be bottom-tab children: {len(seller_in_bottom_tabs)} found")

stale_route = [f"{p.relative_to(ROOT)}:{n}" for p in md_files()
               for n, line in enumerate(read(p).splitlines(), 1)
               if re.search(r"\b92 routes?\b", line)
               and not re.search(r"genuine|stale|check|0 remaining|machine-counted", line, re.I)]
check("no-stale-route-count", not stale_route, f"offenders={stale_route[:4] or 'none'}")

# -------------------------------------------------------------- 5. screen specs
screens = re.findall(r"^### S-\d+ .+", read(P1 / "P1-004-B-SCREEN-SPECIFICATIONS.md"), re.M)
check("screen-spec-count", len(screens) == 59, f"{len(screens)} screens (expected 59)")

# --------------------------------------------------------------- 6. ADR integrity
adr_doc = read(P1 / "P1-005-A-ARCHITECTURE-AND-ADRS.md")
adrs = re.findall(r"^### ADR-\d+ .+", adr_doc, re.M)
check("adr-count", len(adrs) == 14, f"{len(adrs)} ADRs (expected 14)")

approved = re.findall(r"^\|\s*ADR-\d+\s*\|.*\bAPPROVED\b", adr_doc, re.M)
check("no-self-approved-adrs", not approved, f"{len(approved)} ADR(s) marked APPROVED")

# ------------------------------- 7. module dependency map + cycle regression test
check("module-map-present", "### 3.4 Forbidden edges" in adr_doc, "P1-005-A §3.4")
module_rows = {}
for r in rows_under_heading(adr_doc, r"^### *3\.3"):
    if r and r[0].startswith("`"):
        module_rows[r[0].strip("`")] = " ".join(r[1:]).lower()
cycles = []
if "orders" in module_rows and "payments" in module_rows:
    if "payments" in module_rows["orders"]:
        cycles.append("orders->payments")
    if "orders" in module_rows["payments"]:
        cycles.append("payments->orders")
check("no-dependency-cycle", len(cycles) < 2, f"cycle edges={cycles or 'none'}")
check("no-phantom-module", "`media`" not in module_rows.get("social", ""), "social must not depend on non-existent `media`")

# ------------------------------------------------------------- 8. decision IDs
decisions = set(re.findall(r"DEC-\d{3}", read(ROOT / "docs" / "FYNX_DECISION_LOG.md")))
dangling = []
for p in sorted(P1.glob("*.md")):
    for ref in set(re.findall(r"DEC-\d{3}", read(p))):
        if ref not in decisions:
            dangling.append(f"{p.name}:{ref}")
check("decision-ids-resolve", not dangling, f"{len(decisions)} logged decisions, dangling={dangling[:5] or 'none'}")

# --------------------------------------------------------------- 9. phase state
state_ok = []
for name in ["FYNX_READ_FIRST.md", "AGENTS.md", "docs/FYNX_ROADMAP.md"]:
    t = read(ROOT / name)
    state_ok.append(
        re.search(r"Phase 0[^\n]{0,60}CLOSED", t, re.I) is not None
        and re.search(r"Phase 1[^\n]{0,60}ACTIVE", t, re.I) is not None
        and re.search(r"Phase 2[^\n]{0,60}NOT AUTHORI[SZ]ED", t, re.I) is not None
    )
check("phase-state-consistent", all(state_ok), f"{sum(state_ok)}/3 governing docs state 0-CLOSED / 1-ACTIVE / 2-NOT AUTHORIZED")

stale_phase = [f"{p.relative_to(ROOT)}" for p in md_files()
               if any(re.search(r"Phase 0 (is )?(currently )?(ACTIVE|OPEN)\b", line, re.I)
                      and not re.search(r"swept|matches|regex|check|sweep", line, re.I)
                      for line in read(p).splitlines())]
check("no-stale-phase-status", not stale_phase, f"offenders={stale_phase[:4] or 'none'}")

# ------------------------------------------------------- 10. gating + money rule
gates = read(P1 / "P1-006-B-COMPLIANCE-AND-GATES.md")
gate_rows = []
for line in gates.splitlines():
    if line.startswith("|"):
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if cells and FEATURE_ID.fullmatch(cells[0].strip("*` ")):
            gate_rows.append(cells)
ungated_rows = [r[0] for r in gate_rows if "GATED" not in " ".join(r).upper()]
check("gate-register-present", len(gate_rows) == 12 and not ungated_rows,
      f"{len(gate_rows)} gated IDs (expected 12), missing GATED label={ungated_rows or 'none'}")

check("gate-register-matches-matrix", {r[0].strip("*` ") for r in gate_rows} == MONEY_MOVEMENT,
      "P1-006-B §7 gate register must equal the money-movement set in the release matrix")

# ---------------------------------------------------------------- 11. integrity
markers = [p.name for p in md_files() if re.search(r"^(<<<<<<<|=======$|>>>>>>>)", read(p), re.M)]
check("no-conflict-markers", not markers, f"offenders={markers or 'none'}")

broken = []
for p in md_files():
    for m in re.finditer(r"\[[^\]]*\]\(([^)#][^)]*)\)", read(p)):
        target = m.group(1).split("#")[0].strip()
        if not target or target.startswith(("http", "mailto:")):
            continue
        if not (p.parent / target).resolve().exists():
            broken.append(f"{p.relative_to(ROOT)} -> {target}")
check("relative-links-resolve", not broken, f"broken={broken[:5] or 'none'} ({len(broken)} total)")

# ------------------------------------------- 12. report/README/pack agreement
readme = read(P1 / "README.md")
final = read(P1 / "PHASE1_FINAL_COMPLETION_AND_HANDOVER_REPORT.md")
partial_doc = []
for doc_name, text in [("README", readme), ("final-report", final)]:
    for task in ["P1-004", "P1-005", "P1-007"]:
        if not re.search(task + r"[^\n]{0,200}PARTIAL", text):
            partial_doc.append(f"{doc_name}:{task}")
check("status-labels-agree", not partial_doc, f"inconsistent={partial_doc or 'none'}")

# ------------------------------------------------------- 13. no false DONE claims
false_done = [f"{p.name}" for p in P1.glob("*.md")
              if re.search(r"(all|every)[^\n]{0,40}tests?[^\n]{0,20}(passed|executed|green)", read(p), re.I)
              and "0 assertions EXECUTED" not in read(p)]
check("no-unqualified-test-claims", not false_done, f"offenders={false_done or 'none'}")

# ------------------------------------------------- 12. screen spec completeness
# Every screen must be fully specified, inline or through the normative addendum.
ADD_DOC = "docs/phase1/P1-004-D-SCREEN-COMPLETION-ADDENDUM.md"
SPEC_DOC = "docs/phase1/P1-004-B-SCREEN-SPECIFICATIONS.md"
add_txt, spec_txt = read(ROOT / ADD_DOC), read(ROOT / SPEC_DOC)
screens = re.findall(r"^### (S-\d+)", spec_txt, re.M)
row_lines = [l for l in add_txt.splitlines() if re.match(r"^\| S-\d+ \|", l)]
add_ids = {re.match(r"^\| (S-\d+) \|", l).group(1) for l in row_lines}
missing_rows = [s for s in screens if s not in add_ids]
check("screen-addendum-covers-all", not missing_rows,
      f"{len(screens)} screens in P1-004-B, {len(add_ids)} addendum rows, missing={missing_rows or 'none'}")
check("screen-count-consistent", len(screens) == 59 and len(add_ids) == 59,
      f"P1-004-B={len(screens)} P1-004-D={len(add_ids)} (expected 59 each)")

incomplete = []
for l in row_lines:
    cells = [c.strip() for c in l.strip().strip("|").split("|")]
    if len(cells) != 6 or any(not c for c in cells):
        incomplete.append(cells[0])
check("screen-addendum-rows-complete", not incomplete,
      f"{len(row_lines)} rows x 6 fields, incomplete={incomplete or 'none'}")

check("screen-spec-links-addendum", "P1-004-D-SCREEN-COMPLETION-ADDENDUM.md" in spec_txt,
      "P1-004-B must reference the normative addendum")

# ------------------------------------------------------------------- summary
print()
print(f"checks passed: {len(passes)}   failed: {len(failures)}")
if failures:
    print("\nFAILED CHECKS")
    for f in failures:
        print("  -", f)
    sys.exit(1)
print("Phase 1 blueprint validation passed.")
sys.exit(0)
