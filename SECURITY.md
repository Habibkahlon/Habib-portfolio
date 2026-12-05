# Security

This is a static site (no server, no database, no cookies, no forms yet). The main risks
are a bad deploy, a compromised hosting or domain account, and a vulnerable dependency.

## Pre-delivery checklist

Tick every line before a deploy goes to a client, and record the date.

- [ ] `npm run build` and `npm run lint` pass.
- [ ] `npm audit` run. Anything left is listed with whether it ships to visitors (`npm audit --omit=dev` should be clean).
- [ ] Secrets scan of the working tree **and** full git history: no `.env`, API keys, tokens or private keys.
- [ ] `vercel.json` headers present: CSP, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`.
- [ ] Production build tested with those headers: zero CSP violations in the console, 3D, fonts and animations all working (also with `?3d=off`).
- [ ] Live URL checked with `curl -I` and a header scanner (for example securityheaders.com); result recorded.
- [ ] `site.url` in `content.json` is the final address (canonical and `og:url`).
- [ ] No forms without spam protection (form service plus honeypot) and no keys in client code.
- [ ] Client owns the domain and hosting accounts with MFA on; we have delegated access only.
- [ ] Dependabot is enabled on the repository.

## CSP exceptions on this site

| Directive | Value | Why it is needed |
|---|---|---|
| `script-src` | `blob:` | The 3D text library (troika) builds a worker and loads its code from a `blob:` URL. Without it the worker fails and the 3D name never appears. |
| `worker-src` | `blob:` | Same worker. |

Everything else is `'self'` only: no inline scripts, no `unsafe-eval`, no `unsafe-inline`,
no third-party origins, no `data:` images (tested and not needed).

## Incident note (one page)

**Who to contact**

- Site owner: Muhammad Habib Ashfaq. GitHub: https://github.com/Habibkahlon, LinkedIn: see `content.json`.
- Email: habibkahlon@gmail.com (also the contact button on the site). No phone or WhatsApp is listed; `contact.whatsapp` in `content.json` is empty on purpose, so no WhatsApp button shows.
- Hosting: Vercel (account `habibashfaq`, project `habib-portfolio`). Support: https://vercel.com/help
- Client sites: add the client's technical contact and registrar here at handover.

**If something is wrong with the live site, work in this order**

1. **Decide: roll back or take down.** Defaced, wrong content or a bad deploy → roll back (step 2). Suspected account compromise, leaked secret or legal problem → take down (step 3) and also rotate credentials (step 4).

2. **Roll back to the previous deployment.** Every deploy stays available.
   - Dashboard: Vercel → project → Deployments → pick the last good Production deployment → ⋯ → *Instant Rollback* (or *Promote to Production*).
   - CLI: `npx vercel ls` to find the previous deployment URL, then `npx vercel rollback <deployment-url>`. Check with `npx vercel rollback status`.
   - Confirm the live URL shows the old version (`curl -I` and open the page).
   - Note: a rollback stops automatic promotion of new deployments until you promote again; re-enable by promoting or by deploying with `npx vercel --prod`.

3. **Take the site down.** Quickest options, in order of how reversible they are:
   - Vercel → project → Settings → Domains → remove the production domain (stops serving it; add it back to restore).
   - Vercel → project → Settings → Deployment Protection → protect production deployments with Vercel Authentication (visitors then need to log in). Availability of protecting production depends on the Vercel plan, so check it works.
   - Last resort, not reversible: delete the project. Only after confirming the owner wants that.

4. **Rotate access.** Sign out other sessions, change the Vercel and GitHub passwords, check MFA is on, review Vercel team members and tokens, revoke anything unknown. If a secret was committed, revoke it at the provider first, then remove it from git history.

5. **Afterwards.** Redeploy a clean build, re-run the checklist above, and write down what happened, what was done and when.

**Not yet tested:** none of the rollback or take-down steps have been run on this project. Do a rollback drill once there are two production deployments so the first real attempt is not the first attempt.
