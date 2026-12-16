// Runs the local Postiz stack through Docker Compose.
const { spawn } = require('child_process');
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');

const PORT = 4007;
const APP_URL = `http://localhost:${PORT}`;
const PROJECT = 'socialhub';

// Apps started from the Dock or Start menu do not inherit the shell PATH.
const DOCKER_CANDIDATES =
  process.platform === 'win32'
    ? [
        'docker.exe',
        path.join(process.env.ProgramFiles || 'C:\\Program Files', 'Docker', 'Docker', 'resources', 'bin', 'docker.exe'),
      ]
    : [
        'docker',
        '/usr/local/bin/docker',
        '/opt/homebrew/bin/docker',
        '/Applications/Docker.app/Contents/Resources/bin/docker',
        path.join(os.homedir(), '.docker', 'bin', 'docker'),
        '/usr/bin/docker',
      ];

function run(cmd, args, { cwd, onLine, timeoutMs } = {}) {
  return new Promise((resolve) => {
    let out = '';
    let child;
    try {
      child = spawn(cmd, args, { cwd, windowsHide: true });
    } catch (err) {
      return resolve({ code: -1, out: String(err) });
    }
    const timer = timeoutMs ? setTimeout(() => child.kill(), timeoutMs) : null;
    const take = (buf) => {
      const text = buf.toString();
      out += text;
      if (onLine) text.split(/\r?\n/).filter(Boolean).forEach(onLine);
    };
    child.stdout.on('data', take);
    child.stderr.on('data', take);
    child.on('error', (err) => {
      clearTimeout(timer);
      resolve({ code: -1, out: out + String(err) });
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      resolve({ code, out });
    });
  });
}

class Stack {
  constructor({ dataDir, resourcesDir }) {
    this.dir = path.join(dataDir, 'stack');
    this.resourcesDir = resourcesDir;
    this.docker = null;
  }

  get url() {
    return APP_URL;
  }

  get channelsFile() {
    return path.join(this.dir, 'channels.env');
  }

  async findDocker() {
    for (const candidate of DOCKER_CANDIDATES) {
      const res = await run(candidate, ['--version'], { timeoutMs: 8000 });
      if (res.code === 0) {
        this.docker = candidate;
        return true;
      }
    }
    return false;
  }

  async daemonRunning() {
    const res = await run(this.docker, ['info', '--format', '{{.ServerVersion}}'], { timeoutMs: 15000 });
    return res.code === 0;
  }

  // Best effort: open Docker Desktop, then wait for its engine.
  async startDaemon(onLine) {
    if (process.platform === 'darwin') {
      await run('open', ['-g', '-a', 'Docker']);
    } else if (process.platform === 'win32') {
      const exe = path.join(process.env.ProgramFiles || 'C:\\Program Files', 'Docker', 'Docker', 'Docker Desktop.exe');
      if (fs.existsSync(exe)) spawn(exe, [], { detached: true, stdio: 'ignore' }).unref();
    }
    for (let i = 0; i < 45; i++) {
      if (await this.daemonRunning()) return true;
      if (onLine && i % 5 === 0) onLine('Waiting for Docker to start…');
      await new Promise((r) => setTimeout(r, 2000));
    }
    return false;
  }

  // Copies the stack definition into the data folder and creates the env files
  // on first run. Existing env files (and the keys in them) are never replaced.
  prepareFiles() {
    fs.mkdirSync(path.join(this.dir, 'dynamicconfig'), { recursive: true });
    for (const rel of ['docker-compose.yml', path.join('dynamicconfig', 'development-sql.yaml')]) {
      fs.copyFileSync(path.join(this.resourcesDir, rel), path.join(this.dir, rel));
    }
    const core = path.join(this.dir, 'core.env');
    if (!fs.existsSync(core)) {
      const lines = [
        `MAIN_URL=${APP_URL}`,
        `FRONTEND_URL=${APP_URL}`,
        `NEXT_PUBLIC_BACKEND_URL=${APP_URL}/api`,
        `JWT_SECRET=${crypto.randomBytes(48).toString('hex')}`,
        'DATABASE_URL=postgresql://postiz-user:postiz-password@postiz-postgres:5432/postiz-db-local',
        'REDIS_URL=redis://postiz-redis:6379',
        'BACKEND_INTERNAL_URL=http://localhost:3000',
        'TEMPORAL_ADDRESS=temporal:7233',
        'IS_GENERAL=true',
        'DISABLE_REGISTRATION=false',
        'STORAGE_PROVIDER=local',
        'UPLOAD_DIRECTORY=/uploads',
        'NEXT_PUBLIC_UPLOAD_DIRECTORY=/uploads',
        'NX_ADD_PLUGINS=false',
        'API_LIMIT=30',
      ];
      fs.writeFileSync(core, lines.join('\n') + '\n', { mode: 0o600 });
    }
    if (!fs.existsSync(this.channelsFile)) {
      fs.writeFileSync(this.channelsFile, 'MASTODON_URL=https://mastodon.social\n', { mode: 0o600 });
    }
  }

  compose(args, opts = {}) {
    return run(this.docker, ['compose', '-p', PROJECT, ...args], { cwd: this.dir, ...opts });
  }

  up(onLine) {
    return this.compose(['up', '-d', '--remove-orphans'], { onLine });
  }

  stop(onLine) {
    return this.compose(['stop'], { onLine });
  }

  pull(onLine) {
    return this.compose(['pull'], { onLine });
  }

  async logs() {
    const res = await this.compose(['logs', '--no-color', '--tail', '400', 'postiz'], { timeoutMs: 20000 });
    return res.out;
  }

  // Ready once both the web app and the API answer through the bundled proxy.
  async isReady() {
    const ok = async (url) => {
      try {
        const res = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(4000) });
        return res.status < 500;
      } catch {
        return false;
      }
    };
    return (await ok(`${APP_URL}/api/`)) && (await ok(`${APP_URL}/auth`));
  }

  async waitUntilReady(onLine, maxSeconds = 600) {
    for (let waited = 0; waited < maxSeconds; waited += 3) {
      if (await this.isReady()) return true;
      if (onLine && waited % 15 === 0) onLine('Postiz is starting up…');
      await new Promise((r) => setTimeout(r, 3000));
    }
    return false;
  }

  readChannels() {
    const values = {};
    if (!fs.existsSync(this.channelsFile)) return values;
    for (const line of fs.readFileSync(this.channelsFile, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
      if (m) values[m[1]] = m[2];
    }
    return values;
  }

  writeChannels(values) {
    const lines = Object.entries(values)
      .filter(([key, value]) => /^[A-Z0-9_]+$/.test(key) && typeof value === 'string' && value.trim() !== '')
      .map(([key, value]) => `${key}=${value.trim().replace(/[\r\n]/g, '')}`);
    fs.writeFileSync(this.channelsFile, lines.join('\n') + '\n', { mode: 0o600 });
  }
}

module.exports = { Stack, APP_URL };
