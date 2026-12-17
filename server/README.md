# SkillSync API

## Run locally

Install the server dependencies and start the API from this directory:

```powershell
npm install
npm start
```

The local defaults use MongoDB at `mongodb://localhost:27017/skillsync` and the
React development origin `http://localhost:3000`. Configure `MONGODB_URI` and
`CLIENT_ORIGINS` in the server environment when deploying. `CLIENT_ORIGINS` can
contain a comma-separated list of exact frontend origins.

Production deployments must set a long, random `JWT_SECRET` and use HTTPS. The
API stores the signed session in an HTTP-only cookie; do not move session
tokens into browser storage.

## First administrator

All self-registered accounts receive the regular `user` role. Register the
intended administrator account through the app first, then promote that
registered account explicitly:

```powershell
$env:SKILLSYNC_ADMIN_EMAIL = "the-registered-admin@example.com"
npm run promote-admin
Remove-Item Env:\SKILLSYNC_ADMIN_EMAIL
```

The promotion command does not create accounts and will fail if the email has
not registered. Keep the administrator email setting out of committed files.

Project profiles and project summaries are public. Join requests require owner
approval; shared snippets and uploaded source files are private to approved
members, project owners, and administrators. Shared files are download-only
and are never executed by the API.

## Free hosting

The repository includes a [Render Blueprint](https://render.com/docs/blueprint-spec)
at `../render.yaml` and a Vercel SPA rewrite at `../client/vercel.json`. Deploy
the `client/` directory to Vercel and create the API service from the Render
Blueprint. Set Vercel's
`REACT_APP_API_URL` to the Render service origin only (for example,
`https://skillsync-api.onrender.com`); do not add `/api`.

Create a [MongoDB Atlas free cluster](https://www.mongodb.com/pricing) and a
[private Cloudflare R2 bucket](https://developers.cloudflare.com/r2/) first.
The Render service requires these environment variables:

- `MONGODB_URI`: the Atlas connection string, with a database user that has
  access only to the SkillSync database.
- `JWT_SECRET`: Render generates a value from the Blueprint; keep it private.
- `CLIENT_ORIGINS`: the exact Vercel site origin, such as
  `https://skillsync.vercel.app`, without a trailing slash. Comma-separated
  origins are supported.
- `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, and
  `R2_BUCKET_NAME`: credentials for a bucket-scoped R2 token with object read
  and write access.

Keep the R2 bucket private. Avatar images are served through the API; project
contribution files are streamed only after the existing project membership,
owner, or administrator access check. In development, leaving all R2 settings
unset keeps uploads on local disk. Production startup fails if R2 is missing
or only partially configured because Render's free filesystem is ephemeral.

For Atlas network access, Render's free service does not provide a fixed
outbound IP address. If you use Atlas's `0.0.0.0/0` allowlist entry to connect,
use a strong database password and a least-privilege database user. Never put
provider credentials in this repository or in chat; enter them only in the
provider dashboards.

Free tiers have limits, not guarantees: Render services can sleep and have
slower first requests after inactivity; Atlas and R2 quotas and policies can
change, and R2 overage may be billable. Review current provider pricing before
launching. See the [Render free instance limitations](https://render.com/docs/free)
and [R2 pricing](https://developers.cloudflare.com/r2/pricing/). The
`.env.example` files contain local placeholders only.

Before exposing the API publicly, run `npm audit --omit=dev` and resolve any
critical or high-severity findings. The current Mongoose 8 dependency tree still
reports two critical MongoDB driver advisories; the available fix requires a
major Mongoose upgrade and should be handled and tested separately.
