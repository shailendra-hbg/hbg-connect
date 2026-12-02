# HBG Connect: Staging Deploy Guide

This guide sets up a **staging** server with HTTPS and public addresses. It runs real code against a clean database, with the partner and client stand-ins (mock modes) still on.

It assumes a Linux VPS (Ubuntu 22.04 or 24.04). On another host the steps are the same, but the commands differ.

## What runs where

| Part | Folder | Port (local) | Public address (example) |
|---|---|---|---|
| Admin app (Next.js) | `web/` | 3000 | `https://admin-staging.hbg-connect.com` |
| API service (Fastify) | `api-service/` | 4000 | `https://api-staging.hbg-connect.com` |
| MySQL / MariaDB | – | 3306 (local only) | not public |

Caddy sits in front of both apps and provides HTTPS (free Let's Encrypt certificates). Run **one** api-service process only, because its sync worker and rate limit live in memory.

## 0. Hostinger VPS: first-time setup

Do this in **hPanel** (hpanel.hostinger.com) → **VPS**:

1. **Operating system:** VPS → *OS & Panel* → *Operating System* → choose plain **Ubuntu 24.04 64bit**, not an image with a control panel. Panel images (CyberPanel, CloudPanel and others) already take ports 80 and 443, and Caddy needs them. Changing the OS wipes the VPS, so only do it on a new or empty one.
2. **Root password / SSH key:** VPS → *Settings* (or *Overview*) → set the root password, or better, add your SSH public key. Note the VPS **IP address** shown on the overview.
3. **Firewall:** VPS → *Security* → *Firewall*. Create a rule set that allows TCP **22**, **80** and **443** only, and attach it to this VPS. MySQL (3306), 3000 and 4000 stay closed to the internet.
4. **DNS:** where the domain is managed (Hostinger: *Domains* → your domain → *DNS / Nameservers* → *DNS records*), add two **A records** pointing to the VPS IP:
   - `admin-staging` → VPS IP (admin-staging.hbg-connect.com)
   - `api-staging` → VPS IP (api-staging.hbg-connect.com)

   Wait until `ping admin-staging.hbg-connect.com` answers with the VPS IP; this can take from a few minutes to a few hours.
5. **Log in** from your computer (PowerShell): `ssh root@<VPS IP>`.
6. **Create a deploy user** instead of working as root:

   ```bash
   adduser hbg && usermod -aG sudo hbg
   rsync --archive --chown=hbg:hbg ~/.ssh /home/hbg   # only if you added an SSH key
   ```

   Log in again as `ssh hbg@<VPS IP>` and continue below. The `sudo ufw` lines in step 7 are a second firewall on the server itself; keep both.
7. **Snapshots:** VPS → *Backups / Snapshots*. Take a snapshot after the server works; Hostinger can restore the whole VPS from it.

## 1. Server basics

```bash
sudo apt update && sudo apt install -y git mariadb-server
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash - && sudo apt install -y nodejs
sudo npm install -g pm2
sudo apt install -y debian-keyring debian-archive-keyring apt-transport-https curl
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | sudo gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | sudo tee /etc/apt/sources.list.d/caddy-stable.list
sudo apt update && sudo apt install -y caddy
```

DNS: point `admin-staging…` and `api-staging…` (A records) at the server's IP **before** starting Caddy.

## 2. Database (own user, strong password)

```bash
sudo mysql -e "CREATE DATABASE hbg_connect CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
  CREATE USER 'hbg'@'localhost' IDENTIFIED BY 'A-LONG-RANDOM-PASSWORD';
  GRANT ALL PRIVILEGES ON hbg_connect.* TO 'hbg'@'localhost'; FLUSH PRIVILEGES;"
```

MySQL must only listen on localhost (the default). Never open port 3306 to the internet.

## 3. Code

```bash
sudo mkdir -p /srv && cd /srv
git clone https://github.com/shailendra-hbg/hbg-connect.git && cd hbg-connect
git checkout connect-admin-ui        # or main, once merged
cd web && npm ci && cd ../api-service && npm ci --omit=dev && cd ..
```

## 4. Settings

`web/.env.local` (`next start` runs in production mode by itself):

```ini
DATABASE_URL=mysql://hbg:A-LONG-RANDOM-PASSWORD@127.0.0.1:3306/hbg_connect
AUTH_SECRET=<node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))">
APP_URL=https://admin-staging.hbg-connect.com
API_PUBLIC_URL=https://api-staging.hbg-connect.com
MAIL_API_URL=https://api.hbg-tech.com/send-mail/
MAIL_API_KEY=<mail key>
MAIL_FROM=no-reply@highbeamglobal.ae
```

`api-service/.env`:

```ini
NODE_ENV=production
DATABASE_URL=mysql://hbg:A-LONG-RANDOM-PASSWORD@127.0.0.1:3306/hbg_connect
PORT=4000
HOST=127.0.0.1
PUBLIC_URL=https://api-staging.hbg-connect.com
SYNC_INTERVAL_MIN=15
# staging keeps the stand-ins on
INNOVATEMR_MODE=mock
MOCK_CLIENT_SURVEYS=true
SUPPLIER_POSTBACK_MODE=mock
```

Both apps refuse to start in production when a required setting is missing, and say which one. The API service also warns while mock modes are on.

## 5. New database: structure, reference data and first admin

```bash
cd /srv/hbg-connect/web
ADMIN_EMAIL=you@company.com ADMIN_NAME="Your Name" npm run db:setup
```

- This loads `web/db/baseline.sql`: all tables, plus roles, settings, master data, alert rules and HBG entities. It includes **no** demo data.
- It prints the administrator's temporary password **once**. Change it after you log in.
- It refuses to run on a database that already has data.
- **Never run `npm run db:seed` or `npm run db:push` on staging or production.** Seeding replaces everything with demo data and is blocked when `NODE_ENV=production`. Push can drop columns.

## 6. Build and start

```bash
cd /srv/hbg-connect/web && npm run build
cd /srv/hbg-connect
pm2 start "npm --prefix web run start -- -p 3000" --name hbg-web
pm2 start "npm --prefix api-service start" --name hbg-api
pm2 save && pm2 startup   # follow the printed command so both start after a reboot
```

On its first start the API service creates its own tables and the InnovateMR client.

## 7. HTTPS with Caddy

`/etc/caddy/Caddyfile`:

```
admin-staging.hbg-connect.com {
    reverse_proxy 127.0.0.1:3000
}
api-staging.hbg-connect.com {
    reverse_proxy 127.0.0.1:4000
}
```

```bash
sudo systemctl reload caddy
```

Caddy gets and renews the certificates by itself. Firewall: allow only 22, 80 and 443.

```bash
sudo ufw allow OpenSSH && sudo ufw allow 80 && sudo ufw allow 443 && sudo ufw enable
```

## 8. Check it

- `https://api-staging…/api/v1/health` returns `"status": "ok"`.
- `https://api-staging…/docs/supply` shows the Base URL as `https://api-staging…`.
- `https://admin-staging…` lets you log in with the new administrator.
- Then follow the test steps in `docs/HBG-Connect-Operations-Guide.pptx` (the Testing & help section).

## 9. Backups

```bash
sudo mkdir -p /var/backups/hbg
( crontab -l 2>/dev/null; echo '30 2 * * * mysqldump --single-transaction -uhbg -p"A-LONG-RANDOM-PASSWORD" hbg_connect | gzip > /var/backups/hbg/hbg_$(date +\%F).sql.gz && find /var/backups/hbg -mtime +14 -delete' ) | crontab -
```

Copy the backups off the server too.

## 10. Updating staging

```bash
cd /srv/hbg-connect && git pull
cd web && npm ci && npm run build && cd ../api-service && npm ci --omit=dev && cd ..
pm2 restart hbg-web hbg-api
```

The API service applies its own table changes when it starts. For changes to the admin app's tables, run the SQL from the release notes. Do not use `db:push`.

## Before production (later)

- Production database, server and domains of their own (not staging's)
- `INNOVATEMR_MODE=sandbox`, then `production`, with the partner's keys and hash secret
- `MOCK_CLIENT_SURVEYS=false` and `SUPPLIER_POSTBACK_MODE=live`
- Signed entry links on for every supplier
- Monitoring and alerts on the health endpoint, plus off-site backups
