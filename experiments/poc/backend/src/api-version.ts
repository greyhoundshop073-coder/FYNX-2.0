/**
 * API contract identifier for the isolated POC surface.
 *
 * The POC exposes a single, deliberately unversioned `/poc` namespace. Rather
 * than inventing URL versioning for a synthetic environment, every response
 * carries this identifier so the mobile workstream can assert which contract it
 * was built against. A production API must introduce real versioning (see
 * docs/FYNX_P0_005_BACKEND_REVIEW_AND_READINESS.md).
 */
export const API_CONTRACT_VERSION = '2026-12-poc-1';
export const API_CONTRACT_HEADER = 'x-fynx-api-contract';
