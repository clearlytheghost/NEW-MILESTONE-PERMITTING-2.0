# Social Hub desktop

A desktop app, with its own icon, that opens [Postiz](https://github.com/gitroomhq/postiz-app)
(the open-source social media scheduler) and keeps you signed in. Postiz holds every
channel you connect (X, LinkedIn, Facebook, Instagram, YouTube, TikTok and more) and has
a built-in connection for Claude and other agents.

Postiz itself is not modified or copied here. The app runs the official Postiz image.

## Install

Installers are built by GitHub Actions and attached to the
**Social Hub desktop (latest)** release of this repository:

| Computer | File |
| --- | --- |
| Mac | `Social-Hub-mac.dmg` |
| Windows | `Social-Hub-Setup.exe` (adds a desktop shortcut) |
| Linux | `Social-Hub-linux.AppImage` |

The installers are not code-signed. On a Mac, the first time you open the app, right-click
it and choose Open (or allow it under System Settings, Privacy & Security). On Windows,
choose More info, then Run anyway.

## Two ways to run Postiz

On first launch the app asks where the Postiz server lives.

**On this computer.** Needs [Docker Desktop](https://www.docker.com/products/docker-desktop/).
The app downloads and starts everything (about 3 GB the first time) and opens Postiz at
`http://localhost:4007`. Posts go out only while the computer and Docker are running. Agents
can connect only from this computer. Networks that require an https callback address
(Facebook, Instagram, TikTok) cannot be connected in this mode.

**On a server you host.** Enter its address. The server is always on, every network can be
connected, and cloud agents can reach it.

## Menus

- **Social Hub > Channel API Keys** (local mode): paste each network's app keys. They are
  saved in `stack/channels.env` in the app's data folder and never leave the computer.
- **Social Hub > Connect Claude and Other Agents**: opens Postiz's Agents screen, which
  shows your API key and ready-made setup for each agent.
- **Server**: restart, update Postiz, view the log, or stop the server and quit. Closing the
  window leaves the server running so scheduled posts still go out.

## Develop

```bash
npm install
```

```bash
npm start
```

```bash
npm run dist
```

To customise the local stack without editing the app, put a `docker-compose.override.yml`
next to `docker-compose.yml` in the `stack` data folder; the app never overwrites it.

## License

AGPL-3.0-only, the same license as Postiz.
