# Thalai Billing - VPS Deployment Guide (Ubuntu)

Target Domain / Subdomain: `thalai-billing.gemshine.tech`  
Backend Port: `5039`  
Database: Local MongoDB on VPS (`mongodb://127.0.0.1:27017/thalai_billing`)

---

## 🏗️ Architecture Overview

```text
                      Internet (Client Browser)
                                 │
                                 ▼
                     [ Nginx Reverse Proxy ] (Ports 80 & 443 SSL)
                     (thalai-billing.gemshine.tech)
                                 │
            ┌────────────────────┴────────────────────┐
            │                                         │
     Static Frontend                           Backend API
   (/var/www/thalai-billing/dist)       (http://127.0.0.1:5039/api)
                                                      │
                                           ┌──────────┴──────────┐
                                           ▼                     ▼
                                    Local MongoDB           Cloudinary
                                  (127.0.0.1:27017)
```

---

## 📋 Step 1: VPS Server Setup & Essential Tools

Connect to your VPS:
```bash
ssh root@YOUR_VPS_IP
```

Update packages and install basic utilities:
```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y git curl wget gnupg ufw nginx build-essential
```

### 1.1 Install Node.js (v20 LTS):
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
node -v
npm -v
```

### 1.2 Install PM2 (Process Manager):
```bash
sudo npm install -g pm2
```

---

## 🍃 Step 2: Install and Start MongoDB on VPS

### 2.1 Install MongoDB Community Edition (Ubuntu 22.04 / 24.04):
```bash
curl -fsSL https://www.mongodb.org/static/pgp/server-7.0.asc | \
  sudo gpg -o /usr/share/keyrings/mongodb-server-7.0.gpg --dearmor --yes

echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-7.0.gpg ] https://repo.mongodb.org/apt/ubuntu $(lsb_release -cs)/mongodb-org/7.0 multiverse" | \
  sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list

sudo apt update
sudo apt install -y mongodb-org
```

### 2.2 Start, Enable, and Verify MongoDB Service:
```bash
sudo systemctl start mongod
sudo systemctl enable mongod
sudo systemctl status mongod
```

Verify local MongoDB is listening on `127.0.0.1:27017`:
```bash
mongosh --eval "db.adminCommand('ping')"
```

---

## 📂 Step 3: Clone Project & Prepare Web Directory

```bash
sudo mkdir -p /var/www/thalai-billing
sudo chown -R $USER:$USER /var/www/thalai-billing
cd /var/www/thalai-billing

git clone <YOUR_GIT_REPO_URL> .
```

---

## ⚙️ Step 4: Configure Environment Files (`src/.env` & `server/.env`)

### 4.1 Frontend `src/.env` (Vite reads `envDir: './src'` from `vite.config.ts`):
```bash
nano src/.env
```
Add:
```env
VITE_API_URL=/api
```

### 4.2 Backend `server/.env`:
```bash
nano server/.env
```
Paste:
```env
PORT=5039
NODE_ENV=production
MONGODB_URI=mongodb://127.0.0.1:27017/thalai_billing
CORS_ORIGIN=https://thalai-billing.gemshine.tech
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

---

## 🔨 Step 5: Install Dependencies & Build Application

```bash
cd /var/www/thalai-billing

npm install
npm --prefix server install
npm run build:all
```

*(Optional: seed initial sample/admin data)*
```bash
npm --prefix server run seed
```

---

## 🚀 Step 6: Start Backend with PM2 (Port 5039)

```bash
cd /var/www/thalai-billing
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup
```
*(Run the `sudo env PATH=...` command printed by `pm2 startup` if prompted.)*

Check status & health:
```bash
pm2 status
pm2 logs thalai-billing-api --lines 20
curl http://127.0.0.1:5039/api/health
```

---

## 🌐 Step 7: Configure Nginx & DNS

### 7.1 DNS Record:
Add an **A Record** for `gemshine.tech`:
- **Type**: `A`
- **Name / Host**: `thalai-billing`
- **Points to / Value**: `YOUR_VPS_IP`
- **TTL**: `Auto` or `300`

### 7.2 Enable Nginx Site:
```bash
sudo cp /var/www/thalai-billing/nginx/thalai-billing.conf /etc/nginx/sites-available/thalai-billing
sudo ln -sf /etc/nginx/sites-available/thalai-billing /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

---

## 🔒 Step 8: Configure Firewall & Free SSL (HTTPS)

```bash
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw --force enable

sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d thalai-billing.gemshine.tech
```

---

## 🔄 Step 9: Future Deployments (1 Command)

```bash
cd /var/www/thalai-billing
bash deploy.sh
```
