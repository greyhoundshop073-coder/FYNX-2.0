export interface UgcPolicyConfiguration {
  readonly enabled: boolean;
  readonly policyVersion: string;
  readonly termsUrl: string;
  readonly communityStandardsUrl: string;
  readonly supportContact: string;
}

export function getUgcPolicyConfiguration(): UgcPolicyConfiguration {
  const policyVersion = process.env.FYNX_UGC_POLICY_VERSION?.trim() ?? '';
  const termsUrl = process.env.FYNX_UGC_TERMS_URL?.trim() ?? '';
  const communityStandardsUrl = process.env.FYNX_UGC_COMMUNITY_STANDARDS_URL?.trim() ?? '';
  const supportContact = process.env.FYNX_UGC_SUPPORT_CONTACT?.trim() ?? '';
  const responseOwner = process.env.FYNX_UGC_MODERATION_RESPONSE_OWNER?.trim() ?? '';
  const escalationUrl = process.env.FYNX_UGC_ESCALATION_URL?.trim() ?? '';
  const httpsUrl = (value: string) => /^https:\/\/[^\s]+$/i.test(value);
  const enabled =
    process.env.FYNX_UGC_ENABLED === 'true' &&
    process.env.FYNX_UGC_MODERATION_ENABLED === 'true' &&
    process.env.FYNX_UGC_REPORTING_VERIFIED === 'true' &&
    process.env.FYNX_UGC_BLOCKING_VERIFIED === 'true' &&
    process.env.FYNX_UGC_FILTERING_VERIFIED === 'true' &&
    process.env.FYNX_UGC_RATE_LIMITS_VERIFIED === 'true' &&
    process.env.FYNX_UGC_IP_CSAM_PROCESS_VERIFIED === 'true' &&
    policyVersion.length > 0 &&
    httpsUrl(termsUrl) &&
    httpsUrl(communityStandardsUrl) &&
    supportContact.length > 0 &&
    responseOwner.length > 0 &&
    httpsUrl(escalationUrl);
  return { enabled, policyVersion, termsUrl, communityStandardsUrl, supportContact };
}
