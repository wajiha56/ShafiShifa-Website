# Shafi Shifa (shafishifa.com) deploy quickstart

This guide makes **shafishifa.com** run the code from GitHub `main` on your own Ubuntu 22.04/24.04
Namecheap VPS behind nginx. It is the short, step-by-step version of [`DEPLOY.md`](DEPLOY.md); when in
doubt, `DEPLOY.md` is the reference.

---

## 1. What you need

1. **VPS login:** SSH access to your server (its IP address or hostname, and a user that can use `sudo`).
2. **The domain:** access to the DNS settings of `shafishifa.com`, so `shafishifa.com` and
   `www.shafishifa.com` point (A records) to your server's IP address.
3. **GitHub admin access** to `wajiha56/ShafiShifa-Website`, to create the `production` environment,
   its secrets and its variables.

---

## 2. One-time server setup

Log in to your server over SSH and run these commands in order.

### Step 1: Install Node 22, pm2, nginx, certbot and rsync

Downloads and runs the setup script for Node.js 22:

```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
```

Installs Node.js, nginx, certbot and rsync:

```bash
sudo apt-get install -y nodejs nginx certbot python3-certbot-nginx rsync
```

Installs pm2, which keeps the site running:

```bash
sudo npm install -g pm2
```

### Step 2: Create the `deploy` user and the site folders

Creates a `deploy` user that does not need `sudo` during deploys:

```bash
sudo adduser --disabled-password --gecos "" deploy
```

Creates the releases, shared and certificate-check folders:

```bash
sudo mkdir -p /var/www/shafishifa/{releases,shared} /var/www/certbot
```

Gives the `deploy` user ownership of the site folder:

```bash
sudo chown -R deploy:deploy /var/www/shafishifa
```

### Step 3: Put the server settings in `shared/.env`

Opens the settings file (secrets live only here, never in GitHub):

```bash
sudo -u deploy nano /var/www/shafishifa/shared/.env
```

Use `.env.example` in the repo as the list of names. Set at least `NODE_ENV=production` and `PORT=3000`,
then the values you use, for example `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ROSTER_ADMIN_SECRET`,
`ROSTER_CRON_SECRET`, `DOORSTEP_HASH_SALT`, `GEMINI_API_KEY` and the `META_*` WhatsApp keys.
Save and exit: `Ctrl+O`, `Enter`, `Ctrl+X`.

> `SUPABASE_URL` must be the Shafishifa project's address. `ROSTER_ADMIN_SECRET` must be at least
> 24 characters: it is the token for `/admin/roster` and `/admin/queues`.

### Step 4: Start pm2 again after a server reboot

Prints a command for the `deploy` user. Copy and run the exact `sudo` command it shows:

```bash
sudo -u deploy pm2 startup systemd -u deploy --hp /home/deploy
```

### Step 5: Set up nginx and HTTPS

Copies the repo's nginx file into place (run this from a copy of the repo on the server, or see `DEPLOY.md`):

```bash
sudo cp deploy/nginx/shafishifa.conf /etc/nginx/sites-available/shafishifa.conf
```

Turns the site on:

```bash
sudo ln -sfn /etc/nginx/sites-available/shafishifa.conf /etc/nginx/sites-enabled/shafishifa.conf
```

Removes nginx's default welcome site:

```bash
sudo rm -f /etc/nginx/sites-enabled/default
```

Checks the nginx settings and reloads nginx:

```bash
sudo nginx -t && sudo systemctl reload nginx
```

With the A records pointing to this server, gets a free HTTPS certificate and turns on the HTTPS redirect:

```bash
sudo certbot --nginx -d shafishifa.com -d www.shafishifa.com
```

### Step 6: Make a deploy key (on your own computer, not the server)

Creates a key pair named `shafishifa_deploy`:

```bash
ssh-keygen -t ed25519 -f shafishifa_deploy -N "" -C "github-deploy"
```

Copies the public half to the server for the `deploy` user (replace `YOUR_SERVER` with the IP or hostname):

```bash
ssh-copy-id -i shafishifa_deploy.pub deploy@YOUR_SERVER
```

Prints the server's fingerprint, which you paste into GitHub in section 3:

```bash
ssh-keyscan -H YOUR_SERVER
```

---

## 3. GitHub secrets and variables

1. Open `wajiha56/ShafiShifa-Website` on GitHub.
2. Go to **Settings → Environments → New environment**, name it `production` and save.
3. Inside `production`, click **Add environment secret** for each row:

| Name | What to paste | Where to get it |
|---|---|---|
| `DEPLOY_HOST` | your server's IP address or hostname | Namecheap VPS dashboard |
| `DEPLOY_USER` | `deploy` | created in section 2, step 2 |
| `DEPLOY_SSH_KEY` | the whole private key file `shafishifa_deploy`, including the `BEGIN` and `END` lines | made in section 2, step 6 |
| `DEPLOY_KNOWN_HOSTS` | the output of `ssh-keyscan -H YOUR_SERVER` | made in section 2, step 6 |
| `DEPLOY_PATH` | `/var/www/shafishifa` | created in section 2, step 2 |
| `DEPLOY_PORT` | optional: your SSH port, only if it is not `22` | Namecheap VPS SSH settings |
| `FIREBASE_SERVICE_ACCOUNT` | optional but recommended: the whole JSON key of a Firebase service account with the "Firebase Rules Admin" role. The deploy then publishes `firestore.rules` right after the new server is live | Google Cloud console → IAM → Service accounts → Keys → Add key (JSON) |
| `DEPLOY_RESTART_CMD` | optional: leave unset to use the default `pm2 reload shafishifa --update-env \|\| pm2 start dist/server.cjs --name shafishifa` | `DEPLOY.md` |

4. Still inside `production`, add these **environment variables** (not secrets). They are baked into the
   page when the site is built, so only public values go here:

| Name | What to paste | Where to get it |
|---|---|---|
| `VITE_SUPABASE_URL` | the Shafishifa Supabase project address | Supabase → Project Settings → API |
| `VITE_SUPABASE_ANON_KEY` | the **publishable** key (never the service role key) | Supabase → Project Settings → API Keys |
| `VITE_SUPPORT_WHATSAPP` | optional: the support WhatsApp number | your own number |

Without the two Supabase variables the site still runs, but the live roster pages show "coming soon".

Optional repository variables (**Settings → Secrets and variables → Actions → Variables**):
`DEPLOY_SITE_URL` (defaults to `https://shafishifa.com`) and `DEPLOY_ON_PUSH` (see section 6).

---

## 4. First deploy from the Actions tab

1. Open the **Actions** tab of the repository.
2. Click **Deploy to shafishifa.com** in the left list.
3. Click **Run workflow**, keep the branch on `main`, and click **Run workflow** again.
4. Wait for it to finish. It checks the secrets, installs, type-checks, runs the tests, builds the site and
   server, uploads the new release over SSH, tests `/api/health` on port `3099`, switches
   `/var/www/shafishifa/current` to the new release, and reloads the pm2 app `shafishifa` on port `3000`.

If any step fails, the live site is left as it was.

---

## 5. How to check it worked

1. **Health check:** open `https://shafishifa.com/api/health` (or run `curl -fsS https://shafishifa.com/api/health`).
   It should answer without an error.
2. **Home page:** open `https://shafishifa.com/` with a hard refresh. The Shafi Shifa (شافی شفا) site should
   load, and the old blue "VIP Admission Ticket" page should be gone.
3. **GitHub summary:** the finished run shows the commit that went live.

---

## 6. Turning on automatic deploys (three ways)

| | How | What happens |
|---|---|---|
| A. Manual only | leave `DEPLOY_ON_PUSH` unset or `false` | deploys happen only when you click **Run workflow** |
| ⭐ **B. Middle way (recommended)** | set `DEPLOY_ON_PUSH` to `true`, **and** in **Settings → Environments → production** tick **Required reviewers**, add yourself, and save | every merge to `main` builds and then waits for your one-click approval |
| C. Fully automatic | set `DEPLOY_ON_PUSH` to `true`, no required reviewer | every merge to `main` goes live once all checks pass |

---

## 7. Roll back to the previous release

The server keeps the 5 newest releases in `/var/www/shafishifa/releases`.

Log in (`ssh deploy@YOUR_SERVER`) and list them, newest first:

```bash
ls -1t /var/www/shafishifa/releases
```

Switch back to an older release and reload the site in one command (replace `<older-commit>` with a folder
name from the list):

```bash
ln -sfn /var/www/shafishifa/releases/<older-commit> /var/www/shafishifa/current && cd /var/www/shafishifa/current && pm2 reload shafishifa --update-env
```

You can also roll back from GitHub: **Actions → Deploy to shafishifa.com → Run workflow** and pick an older
branch or tag.

---

## 8. Common errors and how to fix them

**"Missing deploy secrets" in GitHub Actions**
- Cause: one of `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_SSH_KEY`, `DEPLOY_KNOWN_HOSTS` or `DEPLOY_PATH` is
  missing, misspelled, or was added outside the `production` environment.
- Fix: open **Settings → Environments → production** and add all five there.

**"Host key verification failed" during SSH or rsync**
- Cause: `DEPLOY_KNOWN_HOSTS` is empty or incomplete, or the server's IP or SSH port changed.
- Fix: run `ssh-keyscan -H YOUR_SERVER` (or `ssh-keyscan -p YOUR_PORT -H YOUR_SERVER` if SSH is not on 22)
  and paste the full output into `DEPLOY_KNOWN_HOSTS`.

**"New release did not answer /api/health; live site unchanged."**
- Cause: the new release failed to start during the test on port `3099`, often because
  `/var/www/shafishifa/shared/.env` is missing a setting. The live site was not touched.
- Fix: on the server, read `/tmp/shafishifa-smoke.log` and `pm2 logs shafishifa`, compare
  `shared/.env` with `.env.example`, then run the workflow again.

**The browser still shows the old "VIP Admission Ticket" page**
- First check where the domain points: `dig +short shafishifa.com` should print your VPS IP address.
  If it does not, fix the A records at your domain registrar and wait for DNS to update.
- If it already points to your VPS, the server is still serving the old app. Check that
  `/etc/nginx/sites-enabled/` holds only `shafishifa.conf` (no old site file), run
  `sudo nginx -t && sudo systemctl reload nginx`, and check with `pm2 list` that no old app is still
  running next to `shafishifa`. Then do a hard refresh.

**The live roster pages say "coming soon" after a deploy**
- Cause: `VITE_SUPABASE_URL` or `VITE_SUPABASE_ANON_KEY` is not set as a variable on `production`.
- Fix: add both (section 3, step 4) and run the workflow again; they only take effect on a new build.

**502 Bad Gateway, or an HTTPS certificate error**
- Cause: nginx is not using `deploy/nginx/shafishifa.conf`, certbot has not been run, or the pm2 app
  `shafishifa` is not listening on `127.0.0.1:3000`.
- Fix: check `sudo tail -f /var/log/nginx/error.log`, run `sudo nginx -t && sudo systemctl reload nginx`,
  and check `pm2 logs shafishifa`. For anything else, see `DEPLOY.md`.
