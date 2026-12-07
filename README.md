# Kawsar Anik — Portfolio

Responsive React portfolio with a phone and laptop friendly Decap CMS editor.

## Local preview

Use Node.js 20.19+ and pnpm. Run `pnpm install`, then `pnpm dev`.

## Publish and enable editing from any device

The project is configured for a GitHub repository deployed on Netlify. `netlify.toml` sets the build command (`pnpm run build`) and publish folder (`dist`). The CMS lives at `/admin/` and uses Netlify Identity with Git Gateway so the invited editor can update images, videos, text, links, client names, and credits from a phone or computer.

One-time account setup is still required because no GitHub or Netlify account is connected here:

1. Create a GitHub repository named `kawsar-anik-portfolio` and push this folder to its `main` branch.
2. Import that repository in Netlify and deploy it. Netlify will provide the public `.netlify.app` address.
3. In Netlify, enable **Identity**, set registration to **Invite only**, then enable **Git Gateway** under Identity services.
4. Set the invite email template URL to `{{ .SiteURL }}/admin/#invite_token={{ .Token }}` so the editor link opens the CMS.
5. Invite `kawsarr.anik@gmail.com` as the site editor.
6. Visit `https://<your-site>.netlify.app/admin/` on phone or laptop, sign in, edit the portfolio, and publish. Changes commit through Git Gateway and trigger a Netlify rebuild.

## Portfolio content

All portfolio copy, social contacts, video lists, projects, role credits, design artwork, behind-the-scenes media, and photos are editable in the CMS. Add each project's roles when ready; only the source-supported Dance Cover cinematography credit is currently filled.
