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
