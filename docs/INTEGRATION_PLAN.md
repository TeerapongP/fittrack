# Integration plan

Phase 1 uses manual activities and a provider-neutral activity table. File import and provider OAuth are future work. Before implementing Strava integration, check current official API documentation and developer agreement, supported scopes, rate limits, storage/display rules, token lifecycle, and webhook requirements. Do not assume a public Zepp API or reverse-engineer private interfaces. Keep OAuth tokens server-only and encrypted, use provider identifiers for de-duplication, and record non-sensitive sync status only.
