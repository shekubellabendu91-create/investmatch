# OpportunityBridge

International opportunities discovery and business connection platform.

**Live site:** https://opportunitybridge.pages.dev  
**Owner:** Sheku Bendu

## Current deployment

- Cloudflare Pages production project: `opportunitybridge`
- GitHub repository: `shekubellabendu91-create/investmatch`
- Production branch: `opportunitybridge`
- Cloudflare D1 database: `opportunitybridge`
- D1 tables: sources, opportunities, enquiries, user_profiles, saved_opportunities, alert_subscriptions, sync_runs
- Cloudflare Worker: `opportunitybridge-discovery`
- Scheduled trigger is configured. The current ingestion implementation is for Remotive's public remote-jobs API only.

## Implemented

- Responsive public discovery homepage, source directory, search and category filters.
- Pages Functions API for public opportunity search, enquiry submission, user profiles, saved opportunities and owner-only moderation.
- Supabase Auth configuration endpoint for the existing registration, sign-in, password recovery and member sessions.
- Existing member matching and inbox pages retained from the original project and rebranded.
- Private owner dashboard with server-side owner-email verification.
- Contact form stores enquiries in D1 and requires consent to reply.
- Source metadata for official career, grant, scholarship and tender portals.
- Smart-AssetEarn retained only as unverified third-party information; no deposit solicitation or guaranteed-return claims.

## Not yet complete / must not be represented as operational

- Automatic feed ingestion currently targets Remotive remote jobs only. Other categories are official portal links until permitted feeds/APIs are integrated and tested.
- Scheduled ingestion is configured but its first successful run still needs verification in the sync log.
- Supabase Auth, legacy member profile/matching tables and private messaging have not been end-to-end tested in this deployment.
- Email alert delivery and automated follow-ups are not enabled; an email provider, credentials, consent preferences and unsubscribe handling are still required.
- Business partnership and investment opportunities are not yet populated with automated verified feeds.
- No customer, traffic, revenue or listing volume claims are made.

## Security notes

- Public browser code uses only a Supabase publishable key.
- Supabase service-role/secret keys are not embedded in frontend code.
- Owner API routes check the verified Supabase user email against a server-side secret.
- Contact enquiries are private and are not exposed by public APIs.
- Always verify eligibility, deadlines and the original publisher's application instructions.

## Sources currently registered

UN Careers, African Development Bank Careers, African Union Careers, World Bank Careers, Grants.gov, EU Funding & Tenders, Erasmus+, DAAD, Chevening, Commonwealth Scholarships, ReliefWeb and Remotive.

## Maintainer

Sheku Bendu
