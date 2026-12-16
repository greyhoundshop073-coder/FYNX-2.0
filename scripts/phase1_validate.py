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
VALID_DISPOSITIONS = {"CORE", "GATED", "LATER", "EXCLUDED", "CORE / LATER"}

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
    return sorted(
        p for p in ROOT.rglob("*.md")
        if ".git" not in p.parts and "node_modules" not in p.parts
    )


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
expected_counts = {"CORE": 63, "GATED": 14, "LATER": 3, "EXCLUDED": 0, "CORE / LATER": 1}
check("matrix-disposition-total", counts == expected_counts,
      f"CORE={counts['CORE']} GATED={counts['GATED']} LATER={counts['LATER']} EXCLUDED={counts['EXCLUDED']} SPLIT={counts['CORE / LATER']}")

# -------------------------------------------------- 3. money is gated, planner out
# Money MOVEMENT is gated (DEC-020). WAL-001/WAL-004 remain GATED under DEC-046
# until an accurate, legally/provider-approved read-only ledger and statement model exists.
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

wallet_ids = [f"WAL-{n:03d}" for n in range(1, 7)]
wallet_not_gated = [i for i in wallet_ids if dispo_by_id.get(i) != "GATED"]
check("wallet-all-gated", not wallet_not_gated,
      f"WAL-001..WAL-006 remain GATED pending legal/provider/ledger approval: offenders={wallet_not_gated or 'none'}")

route_text = read(P1 / "P1-003-ROUTE-REGISTRY.md")
wallet_route_status = {}
for route_id in [f"ME-{n:03d}" for n in range(9, 15)]:
    route_row = next(
        (line for line in route_text.splitlines() if line.startswith(f"| `{route_id}` |")),
        "",
    )
    wallet_route_status[route_id] = bool(route_row) and "| GATED |" in route_row
check("wallet-routes-gated", all(wallet_route_status.values()),
      f"ME-009..ME-014 are GATED in route registry: {wallet_route_status}")

screen_inventory = read(P1 / "P1-004-B-SCREEN-SPECIFICATIONS.md")
wallet_screen_rows = [
    line for line in screen_inventory.splitlines()
    if line.startswith("| S-49 | Wallet") or line.startswith("| S-50 | Wallet")
]
check("wallet-screens-gated", len(wallet_screen_rows) == 2 and all("GATED" in line for line in wallet_screen_rows),
      f"S-49/S-50 Wallet screens are GATED in the inventory: {wallet_screen_rows}")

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

# Route metadata must be complete: app routes have 7 columns, global/shared/admin routes 5.
route_shape_errors = []
route_owner_map: dict[str, set[str]] = {}
for r in _section4:
    rid = r[0].strip("`")
    expected_cols = 5 if rid.startswith(("GLO-", "SHR-", "ADM-")) else 7
    if len(r) != expected_cols or any(not c for c in r):
        route_shape_errors.append(f"{rid}: {len(r)} columns")
    owner_cell = r[-1]
    route_owner_map[rid] = set(FEATURE_ID.findall(owner_cell))
unowned_routes = sorted(rid for rid, owners in route_owner_map.items() if not owners)
check("route-metadata-complete", not route_shape_errors,
      f"143 routes have complete rows; shape errors={route_shape_errors[:4] or 'none'}")
check("route-owner-coverage", unowned_routes == ["SHR-001"],
      f"142/143 feature-owned; unowned={unowned_routes}")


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

# Every traceability row must cover one unique Feature Register ID and resolve to canonical routes.
trace_doc = read(P1 / "P1-007-A-TRACEABILITY-MATRIX.md")
trace_rows = []
for line in trace_doc.splitlines():
    if line.startswith("|"):
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        match = FEATURE_ID.search(cells[0]) if cells else None
        if match:
            trace_rows.append((match.group(1), cells))
trace_ids = [fid for fid, _ in trace_rows]
trace_missing = register_ids - set(trace_ids)
trace_duplicates = sorted({fid for fid in trace_ids if trace_ids.count(fid) > 1})
trace_extra = set(trace_ids) - register_ids
check("traceability-matrix-covers-all-features",
      len(trace_rows) == 81 and set(trace_ids) == register_ids and not trace_duplicates,
      f"rows={len(trace_rows)} missing={sorted(trace_missing) or 'none'} extra={sorted(trace_extra) or 'none'} duplicates={trace_duplicates or 'none'}")
trace_incomplete = [fid for fid, cells in trace_rows if len(cells) != 9 or any(not c for c in cells)]
check("traceability-matrix-rows-complete", not trace_incomplete,
      f"81 rows x 9 populated columns; incomplete={trace_incomplete or 'none'}")
bad_trace_routes = []
owner_mismatches = []
for fid, cells in trace_rows:
    route_cell = cells[3]
    refs = re.findall(r"\b([A-Z]{2,6})-(\d{3})(?:\.\.(\d{3}))?\b", route_cell)
    for prefix, first, last in refs:
        lo, hi = int(first), int(last or first)
        for n in range(lo, hi + 1):
            rid = f"{prefix}-{n:03d}"
            if rid not in route_ids:
                bad_trace_routes.append(f"{fid}->{rid}")
            elif fid not in route_owner_map.get(rid, set()):
                owner_mismatches.append(f"{fid}->{rid}")
check("traceability-route-refs-resolve", not bad_trace_routes,
      f"invalid canonical route references={bad_trace_routes[:5] or 'none'}")
check("traceability-route-ownership-agrees", not owner_mismatches,
      f"feature/route owner mismatches={owner_mismatches[:5] or 'none'}")


# Route-acceptance tests are a separate first-class inventory (RT-NNN).
rt_start = routes_doc.find("## 11. Route acceptance tests")
rt_end = routes_doc.find("## 12.", rt_start + 1) if rt_start >= 0 else -1
rt_source_section = routes_doc[rt_start:rt_end] if rt_start >= 0 and rt_end > rt_start else ""
rt_source_ids = re.findall(r"^\|\s*\`(RT-\d{3})\`", rt_source_section, re.M)
rt_source_unique = set(rt_source_ids)
check("route-acceptance-source-count",
      len(rt_source_ids) == 38 and len(rt_source_unique) == 38,
      f"P1-003 §11 has {len(rt_source_ids)} rows / {len(rt_source_unique)} unique RT IDs (expected 38)")

rt_trace_start = trace_doc.find("### 12.1 Route acceptance test traceability")
rt_trace_end = trace_doc.find("## 13.", rt_trace_start + 1) if rt_trace_start >= 0 else -1
rt_trace_section = trace_doc[rt_trace_start:rt_trace_end] if rt_trace_start >= 0 and rt_trace_end > rt_trace_start else ""
rt_trace_rows = []
for line in rt_trace_section.splitlines():
    if line.startswith("|"):
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if cells and re.fullmatch(r"`RT-\d{3}`", cells[0]):
            rt_trace_rows.append(cells)
rt_trace_ids = [r[0].strip("`") for r in rt_trace_rows]
rt_missing = sorted(rt_source_unique - set(rt_trace_ids))
rt_extra = sorted(set(rt_trace_ids) - rt_source_unique)
rt_duplicates = sorted({i for i in rt_trace_ids if rt_trace_ids.count(i) > 1})
check("route-acceptance-traceability-complete",
      len(rt_trace_rows) == 38 and set(rt_trace_ids) == rt_source_unique and not rt_duplicates,
      f"trace rows={len(rt_trace_rows)} missing={rt_missing or 'none'} extra={rt_extra or 'none'} duplicates={rt_duplicates or 'none'}")
rt_bad_rows = [
    r[0] for r in rt_trace_rows
    if len(r) != 7 or any(not r[i] for i in (1, 2, 3, 4, 5, 6))
    or "NOT RUN" not in r[5] or r[6] != "Project Lead"
]
check("route-acceptance-rows-complete-and-not-run",
      not rt_bad_rows,
      f"38 rows require scope, feature/control, assertion, pass condition, NOT RUN and owner; incomplete={rt_bad_rows[:5] or 'none'}")

blueprint_doc = read(P1 / "P1-007-B-TEST-BLUEPRINT.md")
rt_inventory = re.search(r"^\*\*Exact route test ID inventory:\*\*\s*(.+)$", blueprint_doc, re.M)
rt_blue_ids = re.findall(r"RT-\d{3}", rt_inventory.group(1)) if rt_inventory else []
check("route-acceptance-blueprint-index-complete",
      len(rt_blue_ids) == 38 and len(set(rt_blue_ids)) == 38 and set(rt_blue_ids) == rt_source_unique,
      f"blueprint inventory={len(rt_blue_ids)} IDs; missing={sorted(rt_source_unique-set(rt_blue_ids)) or 'none'}")

rt_group_counts = {
    "registry": sum(1 for i in rt_source_unique if 1 <= int(i[-3:]) <= 6),
    "back-stack": sum(1 for i in rt_source_unique if 10 <= int(i[-3:]) <= 20),
    "deeplink": sum(1 for i in rt_source_unique if 30 <= int(i[-3:]) <= 39),
    "restoration": sum(1 for i in rt_source_unique if 50 <= int(i[-3:]) <= 55),
    "identity-gates": sum(1 for i in rt_source_unique if 60 <= int(i[-3:]) <= 64),
}
check("route-acceptance-group-totals",
      rt_group_counts == {"registry": 6, "back-stack": 11, "deeplink": 10, "restoration": 6, "identity-gates": 5},
      f"{rt_group_counts} (expected 6/11/10/6/5)")

feature_state_counts = {"SPECIFIED": 0, "BLOCKED": 0}
for _, cells in trace_rows:
    state = cells[8].strip("*` ").upper() if len(cells) > 8 else ""
    if state.startswith("SPECIFIED"):
        feature_state_counts["SPECIFIED"] += 1
    elif state.startswith("BLOCKED"):
        feature_state_counts["BLOCKED"] += 1
check("feature-test-group-state-counts",
      len(trace_rows) == 81 and feature_state_counts == {"SPECIFIED": 50, "BLOCKED": 31},
      f"feature rows={len(trace_rows)} {feature_state_counts} (expected 81 / 50 specified / 31 blocked)")

registry_prefix_counts: dict[str, int] = {}
for rid in route_ids:
    prefix = rid.split("-")[0]
    registry_prefix_counts[prefix] = registry_prefix_counts.get(prefix, 0) + 1
coverage_rows = rows_under_heading(trace_doc, r"^## 12\.")
coverage_prefix_counts = {}
for row in coverage_rows:
    if row and re.fullmatch(r"`[A-Z]{2,6}-\*`", row[0]) and len(row) >= 2:
        coverage_prefix_counts[row[0].strip("`").replace("-*", "")] = int(re.sub(r"[^0-9]", "", row[1]) or 0)
check("route-prefix-summary-matches-registry",
      coverage_prefix_counts == registry_prefix_counts,
      f"document={coverage_prefix_counts} registry={registry_prefix_counts}")

threat_section = trace_doc[trace_doc.find("## 13. Threat coverage"):]
threat_ids = set(re.findall(r"\bSEC-T\d{2}\b", threat_section))
check("threat-test-groups-traced",
      len(threat_ids) == 16,
      f"{len(threat_ids)} unique threat test groups (expected 16)")




# --------------------------------------------------------------- 6. ADR integrity
adr_doc = read(P1 / "P1-005-A-ARCHITECTURE-AND-ADRS.md")
adrs = re.findall(r"^### ADR-\d+ .+", adr_doc, re.M)
check("adr-count", len(adrs) == 14, f"{len(adrs)} ADRs (expected 14)")

recommendation_doc = P1 / "P1-005-E-ARCHITECTURE-DECISION-RECOMMENDATION.md"
recommendation_text = read(recommendation_doc) if recommendation_doc.is_file() else ""
recommended_adrs = set(re.findall(r"^\| ADR-(\d{3}) ", recommendation_text, re.M))
expected_adrs = {f"{n:03d}" for n in range(1, 15)}
check("architecture-recommendation-covers-all-adrs",
      recommendation_doc.is_file() and recommended_adrs == expected_adrs,
      f"recommendation rows={len(recommended_adrs)} missing={sorted(expected_adrs-recommended_adrs) or 'none'}")


approved = re.findall(r"^\|\s*ADR-\d+\s*\|.*\bAPPROVED\b", adr_doc, re.M)
check("no-self-approved-adrs", not approved, f"{len(approved)} ADR(s) marked APPROVED")

# ADR-002 must not present the NestJS POC as evidence for the proposed Fastify stack.
adr002_start = adr_doc.find("### ADR-002")
adr003_start = adr_doc.find("### ADR-003", adr002_start + 1) if adr002_start >= 0 else -1
adr002_header = adr_doc[adr002_start:adr002_start + 500] if adr002_start >= 0 else ""
check("adr-002-evidence-status-not-overstated",
      adr002_start >= 0 and adr003_start > adr002_start and
      "records the evidence as PARTIALLY SUPPORTED" in adr002_header,
      "ADR-002 header must agree with P1-005-D §7: NestJS POC only partially supports the proposed stack")

# ------------------- 7. module dependency map + forbidden-edge contract (OD-A5)
check("module-map-present", "### 3.4 Forbidden edges" in adr_doc, "P1-005-A §3.4")

MODULES = {"identity", "content", "social", "shop", "catalogue", "messaging", "search",
           "notifications", "ai", "orders", "payments", "wallet", "safety", "admin", "platform"}

# Authoritative contract is P1-005-D §8.2. P1-005-A §3.3 must state exactly the same graph.
EXPECTED_EDGES = {
    "identity": {"platform"},
    "content": {"platform"},
    "social": {"identity", "content", "safety"},
    "shop": {"identity", "safety"},
    "catalogue": {"shop", "platform"},
    "messaging": {"identity", "social", "safety", "catalogue"},
    "search": {"platform"},
    "notifications": {"identity", "platform"},
    "ai": {"catalogue", "content", "platform"},
    "orders": {"catalogue", "platform"},
    "payments": {"wallet", "platform"},
    "wallet": {"platform"},
    "safety": {"identity", "content", "platform"},
    "admin": MODULES - {"admin"},
    "platform": set(),
}


def dependency_edges(text: str, heading_re: str, col: int | None = None) -> dict[str, set[str]]:
    """Parse a 'module | owns tables | may depend on | status' table into {module: deps}.

    `col` selects the dependency column; without it every cell after the first is scanned, which
    wrongly picks up owned table names that share a module prefix (e.g. `shop_member`).
    """
    edges: dict[str, set[str]] = {}
    for r in rows_under_heading(text, heading_re):
        if not r or not r[0].startswith("`"):
            continue
        mod = r[0].strip("`").strip()
        if mod not in MODULES:
            continue
        cells = [r[col]] if col is not None and len(r) > col else r[1:]
        deps: set[str] = set()
        for cell in cells:
            deps |= {m for m in re.findall(r"`([a-z]+)`", cell) if m in MODULES}
            if re.search(r"\b(any|everything|all)\b", cell, re.I):
                deps |= MODULES - {mod}
        edges[mod] = deps
    return edges


edge_a = dependency_edges(adr_doc, r"^### *3\.3", col=2)
check("dependency-edges-complete", len(edge_a) == len(MODULES),
      f"P1-005-A §3.3 covers {len(edge_a)}/{len(MODULES)} modules")

edge_mismatch = sorted(m for m in MODULES if edge_a.get(m) != EXPECTED_EDGES[m])
check("dependency-edges-match-contract", not edge_mismatch,
      f"modules differing from P1-005-D §8.2: {edge_mismatch or 'none'}")

# Each forbidden edge is asserted separately, so one regression cannot mask another.
FORBIDDEN = ([("payments", "orders"), ("catalogue", "search"),
              ("orders", "ai"), ("payments", "ai"), ("wallet", "ai")]
             + [(m, "admin") for m in sorted(MODULES - {"admin"})]
             + [("wallet", m) for m in sorted(MODULES - {"wallet", "platform"})])
violations = [f"{a}->{b}" for a, b in FORBIDDEN if b in edge_a.get(a, set())]
check("no-forbidden-edge", not violations,
      f"{len(FORBIDDEN)} forbidden edges checked, violations={violations or 'none'}")

phantom = sorted({m for deps in edge_a.values() for m in deps} - MODULES)
check("no-phantom-module", not phantom, f"unknown module names in edges={phantom or 'none'}")

social_row = " ".join(" ".join(r) for r in rows_under_heading(adr_doc, r"^### *3\.3")
                     if r and r[0].startswith("`social`"))
check("social-not-on-media", "media" not in social_row.lower(),
      "social must not depend on a non-existent `media` module")

forbidden_rows = [r for r in rows_under_heading(adr_doc, r"^### *3\.4")
                  if r and r[0].startswith(("`", "any"))]
check("forbidden-edges-documented", len(forbidden_rows) == 6,
      f"P1-005-A §3.4 documents {len(forbidden_rows)} forbidden-edge rules (expected 6)")
first_cols = [r[0] for r in forbidden_rows]
dup_forbidden = sorted({c for c in first_cols if first_cols.count(c) > 1})
check("forbidden-edges-unique", not dup_forbidden, f"duplicate rows={dup_forbidden or 'none'}")

# ------------------------------------------------------------- 8. decision IDs
decisions = set(re.findall(r"DEC-\d{3}", read(ROOT / "docs" / "FYNX_DECISION_LOG.md")))
dangling = []
for p in sorted(P1.glob("*.md")):
    for ref in set(re.findall(r"DEC-\d{3}", read(p))):
        if ref not in decisions:
            dangling.append(f"{p.name}:{ref}")
check("decision-ids-resolve", not dangling, f"{len(decisions)} logged decisions, dangling={dangling[:5] or 'none'}")

# --------------------------------------------------------------- 9. phase state
# Owner decisions DEC-042–DEC-044 closed Phase 1 and authorized Phase 2.
# DEC-045 adds the mandatory reuse-first infrastructure gate.
state_ok = []
for name in ["FYNX_READ_FIRST.md", "AGENTS.md", "docs/FYNX_ROADMAP.md"]:
    t = read(ROOT / name)
    state_ok.append(
        re.search(r"Phase 0[^\n]*CLOSED", t, re.I) is not None
        and re.search(r"Phase 1[^\n]*CLOSED", t, re.I) is not None
        and re.search(r"Phase 2[^\n]*ACTIVE", t, re.I) is not None
    )
check("phase-state-consistent", all(state_ok), f"{sum(state_ok)}/3 governing docs state 0-CLOSED / 1-CLOSED / 2-ACTIVE")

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

phase1_plan = ROOT / "docs" / "research" / "FYNX_PHASE1_PRODUCT_BLUEPRINT_AND_ARCHITECTURE_LOCK_PLAN.md"
g02_closed = "**G-02 — CLOSED.**" in readme
check("canonical-phase1-plan-present-and-gap-closed",
      phase1_plan.is_file() and g02_closed and
      "FYNX_PHASE1_PRODUCT_BLUEPRINT_AND_ARCHITECTURE_LOCK_PLAN.md" in readme,
      "the canonical Phase 1 plan must exist and README G-02 must record its location as closed")
status_mismatches = []
for doc_name, text in [("README", readme), ("final-report", final)]:
    for task in ["P1-004", "P1-005"]:
        if not re.search(task + r"[^\n]{0,200}PARTIAL", text):
            status_mismatches.append(f"{doc_name}:{task} expected PARTIAL")
    if not re.search(r"P1-007[^\n]{0,200}DONE", text):
        status_mismatches.append(f"{doc_name}:P1-007 expected DONE")
check("status-labels-agree", not status_mismatches,
      f"inconsistent={status_mismatches or 'none'}")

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
row_lines = [l for l in add_txt.splitlines() if re.match(r"^\| S-\d+\b", l)]
add_ids = {re.match(r"^\| (S-\d+)\b", l).group(1) for l in row_lines}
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

screen_blocks = re.split(r"(?=^### S-\d{2} )", spec_txt, flags=re.M)
screen_blocks = [block for block in screen_blocks if re.match(r"^### S-\d{2} ", block)]
section_order_count = sum(bool(re.search(r"^\*\*Section order(?: \(normative\))?\.?\*\*", block, re.M))
                          for block in screen_blocks)
check("all-59-screen-section-orders-specified",
      len(screen_blocks) == 59 and section_order_count == 59,
      f"screen blocks={len(screen_blocks)} with normative section order={section_order_count}")

# Browser preview must stay in parity with the canonical 59-screen contract.
preview_path = P1 / "preview" / "59-screen-preview.html"
preview_html = read(preview_path) if preview_path.is_file() else ""
preview_section_count = len(re.findall(r'"sections":"[^"]+"', preview_html))
check("all-59-preview-sections-populated",
      preview_section_count == 59,
      f"preview section data={preview_section_count}/59")

journey_path_count = len(re.findall(r'^\s*"[^"]+":\["S-\d{2}"', preview_html, re.M))
check("11-critical-journey-paths-present",
      journey_path_count == 11,
      f"preview connected journeys={journey_path_count}/11")

preview_ids = set(re.findall(r'"(S-\d{2})"', preview_html))
expected_screen_ids = {f"S-{n:02d}" for n in range(1, 60)}
check("59-screen-preview-covers-all-contracts",
      preview_path.is_file() and preview_ids == expected_screen_ids,
      f"preview IDs={len(preview_ids)} missing={sorted(expected_screen_ids-preview_ids)[:5] or 'none'} extra={sorted(preview_ids-expected_screen_ids)[:5] or 'none'}")


preview_smoke = ROOT / "scripts" / "phase1_preview_smoke.cjs"
workflow_text = read(ROOT / ".github" / "workflows" / "fynx-foundation.yml")
check("59-screen-browser-smoke-automation-present",
      preview_smoke.is_file() and "screenCount: captures.length" in read(preview_smoke)
      and 'page.locator(".phone").screenshot' in read(preview_smoke),
      "Playwright smoke script must capture each of the 59 screen frames")
check("59-screen-rendering-runs-in-ci",
      "preview-rendering:" in workflow_text and "scripts/phase1_preview_smoke.cjs" in workflow_text,
      "foundation workflow must execute the 59-screen browser smoke job")

# ------------------- 12b. newer evidence reconciled into handover, README and ADRs
p1_005_d = read(P1 / "P1-005-D-PHASE0-EVIDENCE-AND-MODULE-MAP.md")
check("readme-cites-p1005d", "P1-005-D" in readme, "README must index the Phase 0 evidence retrieval")
check("readme-cites-p1004d", "P1-004-D" in readme, "README must index the normative screen addendum")
check("final-cites-p1005d", "P1-005-D" in final, "handover must cite the Phase 0 evidence retrieval")
check("final-cites-p1004d", "P1-004-D" in final, "handover must cite the normative screen addendum")
check("od-a5-closed-in-reports",
      all(re.search(r"(OD-A5[^\n]{0,120}(closed|CLOSED)|(closing|closes) OD-A5)", text) is not None
          for text in (readme, final)),
      "README and handover must record OD-A5 as closed")
check("evidence-retrieval-stated",
      "eight other branches" in final and "eight branches" in readme,
      "both must state that Phase 0 evidence came from eight other branches")

STALE_CLAIMS = ["no Phase 0 POC evidence exists", "module map missing", "Phase 0 POC evidence absent",
                "not present on any reachable branch", "no Expo or Flutter application."]
stale_hits = [f"{name}:{phrase}" for name, text in
              [("README", readme), ("final-report", final), ("P1-005-A", adr_doc)]
              for phrase in STALE_CLAIMS if phrase.lower() in text.lower()]
check("no-superseded-evidence-claims", not stale_hits, f"offenders={stale_hits or 'none'}")

od43 = re.search(r"^\|\s*\*\*OD-43\*\*.*$", adr_doc, re.M)
check("od-43-answered", od43 is not None and "ANSWERED" in od43.group(0).upper(),
      "P1-005-A §7 must record OD-43 as answered by P1-005-D")

adr_states: dict[str, str] = {}
for r in rows_under_heading(p1_005_d, r"^## *7\."):
    if r and r[0].startswith("ADR-"):
        cell = r[2] if len(r) > 2 else ""
        adr_states[r[0]] = ("NOT SUPPORTED" if "NOT SUPPORTED" in cell
                            else "PARTIALLY SUPPORTED" if "PARTIALLY" in cell.upper()
                            else "SUPPORTED")
adr_score = {s: sum(1 for v in adr_states.values() if v == s)
             for s in ("SUPPORTED", "PARTIALLY SUPPORTED", "NOT SUPPORTED")}
check("adr-evidence-score", len(adr_states) == 14 and adr_score["SUPPORTED"] == 3
      and adr_score["PARTIALLY SUPPORTED"] == 8 and adr_score["NOT SUPPORTED"] == 3,
      f"{adr_score} across {len(adr_states)} ADRs")
score_sentence = re.search(
    r"\*\*Score:\s*(\d+) supported,\s*(\d+) partially supported,\s*(\d+) not supported", p1_005_d)
check("adr-score-sentence-matches-table",
      score_sentence is not None
      and [int(g) for g in score_sentence.groups()] == [adr_score["SUPPORTED"],
                                                         adr_score["PARTIALLY SUPPORTED"],
                                                         adr_score["NOT SUPPORTED"]],
      f"P1-005-D §7 sentence={score_sentence.groups() if score_sentence else 'missing'} table={list(adr_score.values())}")
check("adr-score-stated-in-handover",
      "3 unsupported" in final.lower() and "8 partial" in final.lower(),
      "handover must state the same ADR evidence score as the table")

# Prevent regression to the superseded Phase 0 branch-only snapshot. These checks
# verify evidence is acknowledged; they do not imply production approval.
check("adr-003-worker-evidence-reconciled",
      "No worker exists to test." not in adr_doc
      and "lease recovery" in adr_doc and "dead-letter" in adr_doc,
      "ADR-003 must acknowledge tested POC worker recovery paths")
check("adr-004-postgres-evidence-reconciled",
      "No schema exists." not in adr_doc
      and "PostgreSQL 17.6" in adr_doc and "contention" in adr_doc,
      "ADR-004 must distinguish the POC schema from the production schema")
check("adr-007-messaging-evidence-reconciled",
      "No messaging implementation exists" not in adr_doc
      and "cursor catch-up" in adr_doc,
      "ADR-007 must acknowledge server-side messaging POC evidence")
p1_005_rows = {r.split("|")[1].strip(): r for r in p1_005_d.splitlines()
               if r.startswith("| ADR-")}
check("adr-009-011-013-partial-evidence-recorded",
      all("**PARTIALLY SUPPORTED**" in p1_005_rows.get(f"ADR-{n}", "")
          for n in ("009", "011", "013"))
      and "trigram" in p1_005_rows.get("ADR-009", "")
      and "migration runner" in p1_005_rows.get("ADR-011", "")
      and "request-ID logging" in p1_005_rows.get("ADR-013", ""),
      "ADR-009/011/013 must record their bounded POC evidence")
check("latest-backend-poc-run-recorded",
      "48094234390" in p1_005_d and "b212729" in p1_005_d,
      "P1-005-D must record the latest backend POC run and head")
check("mobile-lab-evidence-not-denied",
      "No such evidence exists." not in adr_doc
      and "twelve-task source-level task labs" in adr_doc,
      "Appendix B must acknowledge Expo/Flutter task labs and retain native/device gaps")


# ------------------------------------- 14. assurance inventories are measured separately
p1_007_c = read(P1 / "P1-007-C-TRACEABILITY-CLOSURE.md")
# Markdown prose may wrap at arbitrary line boundaries. Normalize whitespace before
# checking semantic inventory phrases so layout-only wrapping cannot fail validation.
p1_007_c_normalized = re.sub(r"\s+", " ", p1_007_c)
check("test-inventory-summary-reconciled",
      "81 feature test groups" in p1_007_c_normalized
      and "16 threat test groups" in p1_007_c_normalized
      and "38 route acceptance tests" in p1_007_c_normalized
      and "135 planned assurance groups" in p1_007_c_normalized
      and "previous single **89-entry** aggregate was not traceable" in p1_007_c_normalized,
      "closure must separately state 81 feature, 16 threat and 38 route groups; no obsolete combined 89-entry total")
check("product-runtime-tests-not-claimed-executed",
      "Product assertions executed remain **zero**" in p1_007_c
      and "38 NOT RUN" in p1_007_c,
      "product acceptance remains unexecuted; route suite remains NOT RUN")

threats = set(re.findall(r"\bT-\d{2}\b", read(P1 / "P1-006-A-THREAT-MODEL-AND-DATA.md")))
check("threat-count", len(threats) == 16, f"{len(threats)} threats (expected 16)")
# ------------------------- 15. every commit SHA cited by the handover must exist
try:
    import subprocess

    def resolves(sha: str) -> bool:
        return subprocess.run(["git", "cat-file", "-e", sha], cwd=str(ROOT),
                              capture_output=True).returncode == 0

    cited = sorted({token for token in re.findall(r"`([0-9a-f]{7,40})`", final) if not token.isdigit()})
    unresolved = [s for s in cited if not resolves(s)]
    check("handover-shas-resolve", bool(cited) and not unresolved,
          f"{len(cited)} cited SHAs, unresolved={unresolved[:4] or 'none'}")
except Exception as exc:  # pragma: no cover - environment without git
    check("handover-shas-resolve", False, f"git unavailable: {exc}")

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
