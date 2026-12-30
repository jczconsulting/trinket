# Trinket | Briana Steelman’s handoff

**Briana, start here.** Upload the ZIP to a new chat in your own ChatGPT account and paste FIRST-PROMPT.txt. Pin that conversation as Trinket HQ. Pick a daily time, timezone and delivery channel. Your AI should work through the technical checklist for you. You handle personal sign-ins, approvals and decisions. If ZIP reading is unavailable, extract the archive and attach the guide, job instructions, tracker, prompts and this file first.

**Returning later?** Say “Resume Trinket. Reconcile my progress, including anything I did myself, and show me the next missing step.” If you change chats, bring the latest private state, not just the blank starter. Say “Pause outbound work” to request a stop and get cancellation receipts. Verify any provider queues the AI cannot reach.

**Try the demo.** Open Trinket-Demo.html in a desktop browser. It runs independently, with pretend friends, simulated payments and browser-only storage. Reset clears local practice data. No Tiffany account is needed.

**For your AI.** Upload this ZIP in your own account. Paste the text in FIRST-PROMPT.txt. Keep credentials in provider dashboards. Do not upload a populated .env file or give an assistant a password.

## Pick a name when you’re ready

See [the 40 domain checks and shortlist](Trinket-Pilot-Brief.md#choose-a-domain-with-your-ai). You can suggest a completely different name or skip the purchase and keep the free hosting address.

## Open your dashboard

Open **Trinket-HQ-Preview.html** now for a fictional walkthrough. Changes reset on reload. After deployment use your own site address followed by **/dashboard.html**. Sign in with founder MFA. Ask your AI to put that link in the pinned chat and generate a desktop shortcut. Save the verified link, never an email sign-in token. All eight tabs are in one place. Other users see only their own pilot.

New installation: run schema.sql once. Existing staging installation from the previous kit: back up first, then apply only dashboard.sql once and redeploy the updated code. Never run both scripts on the same database. Use npm ci, npm run build, then npm test. Confirm private CI availability and spending limits before pushing the included workflow.

## What you own after setup

Use a private GitHub repository, Supabase project, Cloudflare Pages project and optional domain registered under accounts you control. Save recovery codes offline and enable MFA on each provider. The current ChatGPT Site is separate. These files do not transfer its URL, visitor data or account. No customer records or credentials are included. Confirm rights to the supplied artwork and brand before commercial use.

| Entry point | Purpose |
| --- | --- |
| Trinket-Demo.html | Original offline demonstration |
| public/index.html | Hosted practice experience, with a link to the pilot |
| /pilot.html | Separate pilot with email links, optional Google and Apple, required authenticator, groups, join codes, secret draws and founder CRM |
| schema.sql | Fresh staging database setup. Owner permissions require explicit approval in SQL |
| functions/api/check.js | Founder-only test checkout and self-addressed test email |
| Trinket-Pilot-Brief.md and Trinket-AI-Prompt.txt | Business plan and operating instructions |

## Setup checklist

1. Make a new private GitHub repository. Put the contents of this folder at its root. Keep node_modules, local credentials and private data out. Use Node 24. Run `npm ci`, `npm test`, then `npm run build`. The default build shows an unconnected pilot screen. Never put a service key in browser code.
2. In a fresh Supabase project, run schema.sql once in SQL Editor. It creates tables and functions, with no founders by default. Copy the project URL without a trailing slash and the **publishable** key from Connect. Create a separate staging project for real tests. Do not run this against an existing app.
3. In Cloudflare Pages connect only this repository. Build command `npm run build`, output directory `public`, project root left blank. Set NODE_VERSION to 24, SUPABASE_URL to the project URL and SUPABASE_PUBLISHABLE_KEY to the sb_publishable_ key. Deploy. Use the stable HTTPS origin without a trailing slash as PILOT_ORIGIN and redeploy. Do not give untrusted preview branches credentials. Restrict access to invited testers.
4. In Supabase Auth set Site URL to the stable origin and allow that exact origin followed by /pilot.html as a redirect. Enable email links and authenticator TOTP enrollment and verification. Configure custom SMTP with a verified sending domain before inviting outside testers. Keep signups limited to pilot users. Open /pilot.html and use the email link in the same browser. Scan the QR in your authenticator and verify. Keep recovery access to the Supabase dashboard. Rehearse lost-device recovery before onboarding others.
5. Verify your own confirmed email and UUID in Auth → Users. In SQL Editor execute the following only with your own verified UUID substituted. Never grant founder status from a signup form.

    insert into trinket.owners(id) values ('REPLACE_WITH_BRIANAS_VERIFIED_UUID');

   Refresh after MFA. Confirm Trinket HQ appears. Add one fictional record and edit its follow-up date. Use a second account to verify the desk is absent. Database policies enforce this independently of the screen.
6. Optional Google and Apple sign-in. In each provider configure the Supabase Auth callback shown in its dashboard. Enable the provider in Supabase with its credentials, then set ENABLE_GOOGLE or ENABLE_APPLE to true in Pages and rebuild. Leave Apple disabled until eligible. Verify sign-in and MFA separately for every enabled provider.
7. Optional test integrations. Add STRIPE_TEST_KEY as an encrypted Pages secret using sk_test_ only. Set RESEND_API_KEY as a secret and MAIL_FROM to a verified sender. Redeploy. Trinket HQ can open one $38 Stripe sandbox session and send a test to the founder’s confirmed email. Email checks use a daily idempotency key. No customer email or fulfillment is wired. Confirm the events in each provider. Never use real payment details.
8. Add an owned domain to Pages only when ready. Verify DNS and HTTPS, then update PILOT_ORIGIN and the Supabase site and redirect URLs. Rebuild. Retest email links and providers. Use the included hosting address first to avoid domain expense.
9. Run three distinct test accounts through MFA, create, join by code, refresh, lock and draw. Check everyone has a different recipient and cannot redraw. Confirm a fourth account cannot see the group. Keep codes private. The current code is reusable until lock, so use synthetic data only. Check every enabled login on a phone too.

## Before accepting customers

The practice quiz, gift cards and album are independent of the signed-in pilot. The pilot uses a short text clue, a cap and a private group draw. The CRM tracks contacts, stages and follow-ups. Group creation, participant joins and draws are counted automatically after schema installation. No real catalog, payment webhook, shared photo uploads, merchant payouts, customer mailing jobs, external analytics imports, scheduled AI agents or vendor portal are running. No commercial launch is implied.

Before real use add expiring recipient-bound invites, consent, removal and privacy procedures, backup and restore tests, abuse protections, a recovery process, access reviews, production email and order reconciliation. Test stockouts, dropouts, late packages and refunds. Require owner approval for a live payment workflow. Keep the initial release in staging until these checks pass.

## Provider guides

- [Cloudflare Pages Git integration](https://developers.cloudflare.com/pages/configuration/git-integration/)
- [Supabase email sign-in](https://supabase.com/docs/guides/auth/auth-email-passwordless)
- [Google](https://supabase.com/docs/guides/auth/social-sign-in/auth-google) and [Apple](https://supabase.com/docs/guides/auth/social-sign-in/auth-apple)
- [Authenticator MFA](https://supabase.com/docs/guides/auth/auth-mfa/totp)
- [Stripe testing](https://docs.stripe.com/testing) and [Resend](https://resend.com/docs)
