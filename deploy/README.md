# Deploy to Vultr + NameSilo

This project has two parts that run together on one VPS:

- Static site: served by nginx from the repository root.
- Contact backend: Node.js + Express + SQLite, kept alive by PM2 on port `8787`.

## 1. NameSilo DNS

1. Log in to NameSilo and open **Manage My Domains**.
2. Select your domain and open **DNS Records**.
3. Add two A records:

| Type | Host | Value |
| --- | --- | --- |
| A | `@` | 45.76.155.127 |
| A | `www` | 45.76.155.127 |

Delete any default A records that point elsewhere if they conflict.

## 2. Create the Vultr server

1. Deploy a new Vultr Cloud Compute instance.
2. Choose **Ubuntu 22.04 LTS**.
3. Choose a region close to your buyers (Singapore or Tokyo are common for overseas
   customers).
4. Note the public IPv4 address.
5. In **Firewall**, make sure ports `22`, `80`, and `443` are open.

## 3. Server setup

SSH into the server as `root` (or the configured user), then:

```bash
apt update
apt install -y nginx
curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
apt install -y nodejs
npm install -g pm2
```

Upload or clone this repository to `/home/ubuntu/Tomoli`, then install dependencies:

```bash
cd /home/ubuntu/Tomoli/server
npm install --omit=dev
```

## 4. Configure nginx

Copy `deploy/nginx.conf` as shown, then:

```bash
sudo cp deploy/nginx.conf /etc/nginx/sites-available/tomoli
sudo ln -s /etc/nginx/sites-available/tomoli /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## 5. Start the backend with PM2

Create the database directory first, then start PM2 from the repository root:

```bash
sudo mkdir -p /var/lib/tomoli
sudo chown -R $USER:$USER /var/lib/tomoli

cd /home/ubuntu/Tomoli
pm2 start deploy/ecosystem.config.js
pm2 save
pm2 startup
```

Run the command printed by `pm2 startup` so the backend restarts after reboot.

## 6. Point the frontend to the backend

In `script.js`, set:

```js
formEndpoint: 'https://www.tomoliapparel.com/api/inquiry'
```

## 7. Enable HTTPS

```bash
apt install -y certbot python3-certbot-nginx
certbot --nginx -d tomoliapparel.com -d www.tomoliapparel.com
```

After this, the site is available at `https://www.tomoliapparel.com`.

## 8. Updating an existing deployment

After a `git push`, update the VPS like this:

```bash
cd /home/ubuntu/Tomoli
git status                  # the server copy must be clean; stash or reset if not
git pull origin master

cd server && npm install --omit=dev && cd ..
pm2 reload tomoli-contact

sudo cp deploy/nginx.conf /etc/nginx/sites-available/tomoli
sudo nginx -t && sudo systemctl reload nginx
```

Notes:

- If the site was originally copied with `scp`/`rsync` instead of cloned, either clone it properly
  (`git clone https://github.com/Gg-002/Tomoli /home/ubuntu/Tomoli`) or rsync the new files over;
  keep `/var/lib/tomoli` outside the repo so the SQLite database is never overwritten.
- `nginx.conf` now enables gzip for CSS/JS and adds cache headers. Without it the new WebP images
  load fast but `styles.css` / `script.js` are still sent uncompressed and revalidated on every visit.
- `images/*.mp4` is git-ignored: the About video stays missing until you copy it to the server.
- After `certbot --nginx`, make the TLS block use `listen 443 ssl http2;` (nginx 1.18 does not
  support the standalone `http2 on;` directive) and `sudo systemctl reload nginx`.
- Verify: `curl -sI https://www.tomoliapparel.com/styles.css | grep -i content-encoding` should say `gzip`,
  and `curl -sI https://www.tomoliapparel.com/images/opt/home/hero-1.webp` should show `Cache-Control`.


## 9. Factory video (not in git)

The 1.5 GB 4K source (`第三版英文版.mp4`) is not committed. The site plays `media/about-720.mp4`:
1280x720, H.264 + AAC, faststart, 2:34, ~26 MB. The poster is `images/opt/about/video-poster.webp`.

Upload it once after deploying:

```bash
ssh ubuntu@45.76.155.127 "mkdir -p /home/ubuntu/Tomoli/media"
scp media/about-720.mp4 ubuntu@45.76.155.127:/home/ubuntu/Tomoli/media/
```

`media/` is git-ignored, so `git pull` leaves the file alone. If you ever rsync with `--delete`,
add `--exclude media`.

Re-encode from the source if needed:

```bash
ffmpeg -i 第三版英文版.mp4 -vf "scale=-2:720,fps=30" \
  -c:v libx264 -preset medium -crf 28 -pix_fmt yuv420p \
  -movflags +faststart -c:a aac -b:a 96k -ac 2 media/about-720.mp4
```
