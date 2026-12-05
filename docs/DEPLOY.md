# Deploying shafishifa.com to your own server

As of 5 Dec 2026, shafishifa.com still serves an older AI Studio build (the blue "VIP Admission Ticket" page).
This guide puts the GitHub version live and keeps it updated from `main`.

```
GitHub main ──► Actions "Deploy to shafishifa.com" ──► checks + build ──► rsync over SSH
                                                                         │
   /var/www/shafishifa/releases/<commit>/  ◄────────────────────────────┘
        npm ci --omit=dev → smoke test on port 3099 (/api/health) → switch `current` → pm2 reload
   nginx :80/:443 ──► /assets, /fonts, /specialty-icons from current/dist ; everything else ──► Node :3000
```

A failed check, build or smoke test leaves the live site untouched. The 5 newest releases stay on the server for rollback.

## 1. One-time server setup (Ubuntu 22.04/24.04)

```bash
# Node 22, pm2, nginx, certbot, rsync
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs nginx certbot python3-certbot-nginx rsync
sudo npm install -g pm2

# A deploy user that owns the site folder (no sudo needed for deploys)
sudo adduser --disabled-password --gecos "" deploy
sudo mkdir -p /var/www/shafishifa/{releases,shared} /var/www/certbot
sudo chown -R deploy:deploy /var/www/shafishifa

# Secrets live on the server only, never in GitHub: copy the keys from .env.example and fill them in
sudo -u deploy nano /var/www/shafishifa/shared/.env     # NODE_ENV=production, PORT=3000, SUPABASE_*, META_*, ...

# pm2 starts the app again after a reboot
sudo -u deploy pm2 startup systemd -u deploy --hp /home/deploy   # run the command it prints
```

nginx and HTTPS:

```bash
sudo cp deploy/nginx/shafishifa.conf /etc/nginx/sites-available/shafishifa.conf
sudo ln -sfn /etc/nginx/sites-available/shafishifa.conf /etc/nginx/sites-enabled/shafishifa.conf
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d shafishifa.com -d www.shafishifa.com    # adds HTTPS + redirect
```

DNS: point the `A` records of `shafishifa.com` and `www` at this server, away from AI Studio / Cloud Run.

## 2. Connect GitHub to the server

On your own computer, make a key that is only for deploys:

```bash
ssh-keygen -t ed25519 -f shafishifa_deploy -N "" -C "github-deploy"
ssh-copy-id -i shafishifa_deploy.pub deploy@YOUR_SERVER     # or append the .pub to ~deploy/.ssh/authorized_keys
ssh-keyscan -H YOUR_SERVER                                   # copy this output for DEPLOY_KNOWN_HOSTS
```

In GitHub: **Settings → Environments → New environment "production"**. Then add these **secrets** under it:

| Secret | Value |
|---|---|
| `DEPLOY_HOST` | server IP or hostname |
| `DEPLOY_USER` | `deploy` |
| `DEPLOY_SSH_KEY` | the whole private key file `shafishifa_deploy` |
| `DEPLOY_KNOWN_HOSTS` | the `ssh-keyscan` output (stops a fake server receiving the site) |
| `DEPLOY_PATH` | `/var/www/shafishifa` |
| `DEPLOY_PORT` | optional, if SSH is not on 22 |
| `DEPLOY_RESTART_CMD` | optional; default `pm2 reload shafishifa --update-env \|\| pm2 start dist/server.cjs --name shafishifa` |

Optional **variables** (Settings → Variables): `DEPLOY_SITE_URL` (default `https://shafishifa.com`) and `DEPLOY_ON_PUSH`.

Browser **variables** on the `production` environment (public values, baked into the page at build time):
`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (the Supabase publishable key, never the service role key) and,
if you use it, `VITE_SUPPORT_WHATSAPP`. Without the two Supabase ones the live roster pages show "coming soon".

Adding a **required reviewer** to the `production` environment makes every deploy wait for your approval: a middle way between fully manual and fully automatic.

## 3. Deploy

Three pathways:

| | How | When |
|---|---|---|
| A. By hand | Actions → **Deploy to shafishifa.com** → Run workflow | first deploys, or when you want full control |
| ⭐ B. Middle way | set `DEPLOY_ON_PUSH=true` **and** a required reviewer on `production` | every merge to main waits for one click |
| C. Automatic | set `DEPLOY_ON_PUSH=true`, no reviewer | every merge to main goes live once checks pass |

The job summary shows the commit that went live. Check: `https://shafishifa.com/api/health`.

## 4. Roll back

```bash
ssh deploy@YOUR_SERVER
ls -1t /var/www/shafishifa/releases            # newest first
ln -sfn /var/www/shafishifa/releases/<older-commit> /var/www/shafishifa/current
cd /var/www/shafishifa/current && pm2 reload shafishifa --update-env
```

Or run the workflow on an older commit (Actions → Run workflow → pick the branch or tag).

## Notes

- The release holds only what the server reads: `dist/`, `package.json`, `package-lock.json`, `honeybee/`, `public/.well-known/`, `public/robots.txt`. Secrets stay in `shared/.env`.
- The repo's root `nginx.conf` is for a static-only container and can't run `/api`; use `deploy/nginx/shafishifa.conf` on this server.
- Logs: `pm2 logs shafishifa`, `sudo tail -f /var/log/nginx/error.log`.
