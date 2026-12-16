# Social Hub: hosted Postiz on Railway

The Social Hub desktop app points at a Postiz server hosted in the Railway project
`social-hub`. It runs the official images, with no Elasticsearch.

| Service | Image | Notes |
| --- | --- | --- |
| `postiz` | `ghcr.io/gitroomhq/postiz-app:latest` | Public domain targets port 5000. Volume at `/uploads`. |
| `Postgres` | Railway Postgres | Postiz data. |
| `Redis` | Railway Redis | |
| `temporal` | `temporalio/auto-setup:1.28.1` | Private only, `temporal.railway.internal:7233`. |
| `Postgres-oCkI` | Railway Postgres | Temporal data. |

Settings that are easy to get wrong:

- `postiz` needs `PORT=3000`. Railway otherwise injects the domain's port (5000) and the
  Postiz backend collides with the proxy inside the image.
- `temporal` runs with `ENABLE_ES=false` and `SKIP_ADD_CUSTOM_SEARCH_ATTRIBUTES=true`.
  Without Elasticsearch only three text search attributes are allowed, and Temporal's
  sample attributes leave no room for the two Postiz registers.
- `temporal` needs `BIND_ON_IP=0.0.0.0` and `TEMPORAL_BROADCAST_ADDRESS=127.0.0.1`.
- `postiz` has `DISABLE_REGISTRATION=true`: only the first account can sign up.
- Channel keys (`X_API_KEY`, `LINKEDIN_CLIENT_ID`, and so on) are variables on the
  `postiz` service. Each network's redirect address is
  `https://<public domain>/integrations/social/<channel>`.
- If `temporal` is redeployed, redeploy `postiz` afterwards so its workers reconnect.
