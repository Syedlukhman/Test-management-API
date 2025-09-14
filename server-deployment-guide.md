# Dtest Application - Server Deployment Guide
## Deployment to lab.belzir.com

This guide provides step-by-step instructions to deploy your Dtest application to your specific server.

## Server Details
- **Server Address**: lab.belzir.com
- **SSH Port**: 2006
- **Application URLs** (after deployment):
  - Web App: http://lab.belzir.com:3000
  - API: http://lab.belzir.com:5000

## Prerequisites

1. SSH access to the server
2. Docker and Docker Compose installed on the server
3. Your Docker Hub images are publicly available

## Step-by-Step Deployment

### Step 1: Connect to Your Server

```bash
# Connect via SSH
ssh -p 2006 username@lab.belzir.com

# Replace 'username' with your actual username
```

### Step 2: Install Docker (if not already installed)

```bash
# Update system packages
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/download/v2.20.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Add your user to docker group
sudo usermod -aG docker $USER

# Log out and back in for group changes to take effect
exit
ssh -p 2006 username@lab.belzir.com
```

### Step 3: Create Project Directory

```bash
# Create and navigate to project directory
mkdir ~/dtest-app && cd ~/dtest-app
```

### Step 4: Create Docker Compose Configuration

```bash
# Create docker-compose.yml file
cat > docker-compose.yml << 'EOF'
version: "3.8"

services:
  api:
    image: syedlukhman64/dtest-api:latest
    container_name: dtest-api
    ports:
      - "5000:5000"
    environment:
      - PORT=5000
      - MONGO_HOST=mongo
      - MONGO_PORT=27017
      - MONGO_DB=dtest
      - EMAIL_USER=${EMAIL_USER}
      - EMAIL_PASS=${EMAIL_PASS}
      - PASSWORD_PEPPER=${PASSWORD_PEPPER}
    depends_on:
      - mongo
    networks:
      - dtest-network
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:5000/api/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  web:
    image: syedlukhman64/dtest-web:latest
    container_name: dtest-web
    ports:
      - "3000:3000"
    depends_on:
      - api
    networks:
      - dtest-network
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000"]
      interval: 30s
      timeout: 10s
      retries: 3

  mongo:
    image: mongo:7
    container_name: dtest-mongo
    ports:
      - "27017:27017"
    environment:
      - MONGO_INITDB_DATABASE=dtest
    volumes:
      - mongo_data:/data/db
    networks:
      - dtest-network
    restart: unless-stopped
    healthcheck:
      test: echo 'db.runCommand("ping").ok' | mongosh localhost:27017/dtest --quiet
      interval: 30s
      timeout: 10s
      retries: 3

volumes:
  mongo_data:
    driver: local

networks:
  dtest-network:
    driver: bridge
EOF
```

### Step 5: Create Environment Configuration

```bash
# Create .env file with your configuration
cat > .env << 'EOF'
# Email configuration (for notifications)
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Security
PASSWORD_PEPPER=your-secret-pepper-string

# Database configuration
MONGO_HOST=mongo
MONGO_PORT=27017
MONGO_DB=dtest
EOF

# Edit the .env file with your actual values
nano .env
```

**Important**: Replace the placeholder values in `.env` with your actual:
- Email credentials (for sending notifications)
- A secure password pepper (random string for password hashing)

### Step 6: Configure Firewall

```bash
# Allow necessary ports through firewall
sudo ufw allow 22/tcp      # SSH (if using default port)
sudo ufw allow 2006/tcp    # SSH (your custom port)
sudo ufw allow 3000/tcp    # Web application
sudo ufw allow 5000/tcp    # API server
sudo ufw enable
```

### Step 7: Deploy the Application

```bash
# Pull the latest images
docker-compose pull

# Start the application
docker-compose up -d

# Check if all services are running
docker-compose ps
```

### Step 8: Verify Deployment

```bash
# Check container logs
docker-compose logs -f

# Test API health endpoint
curl http://localhost:5000/api/health

# Test web application
curl http://localhost:3000
```

## Access Your Application

Once deployed, your application will be available at:

- **Web Application**: http://lab.belzir.com:3000
- **API Server**: http://lab.belzir.com:5000
- **Default Admin Login**:
  - Email: admin@example.com
  - Password: admin123

## Management Commands

### View Application Status
```bash
docker-compose ps
```

### View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f api
docker-compose logs -f web
docker-compose logs -f mongo
```

### Update Application
```bash
# Pull latest images and restart
docker-compose pull
docker-compose up -d
```

### Stop Application
```bash
docker-compose down
```

### Restart Application
```bash
docker-compose restart
```

### Scale Services
```bash
# Scale web service to 2 instances
docker-compose up -d --scale web=2

# Scale API service to 2 instances
docker-compose up -d --scale api=2
```

## Backup and Maintenance

### Backup MongoDB Data
```bash
# Create backup directory
mkdir -p ~/backups

# Backup database
docker exec dtest-mongo mongodump --out /backup
docker cp dtest-mongo:/backup ~/backups/mongodb-backup-$(date +%Y%m%d-%H%M%S)
```

### Restore MongoDB Data
```bash
# Restore from backup
docker cp ~/backups/mongodb-backup-YYYYMMDD-HHMMSS dtest-mongo:/restore
docker exec dtest-mongo mongorestore /restore
```

### System Monitoring
```bash
# Monitor resource usage
docker stats

# Monitor disk usage
df -h
du -sh ~/dtest-app
```

## Production Optimizations

### 1. Use Nginx Reverse Proxy (Optional)

For production, consider adding Nginx for:
- SSL termination
- Load balancing
- Static file serving
- Security headers

### 2. Set up SSL Certificate

```bash
# Install Certbot
sudo apt install certbot

# Get SSL certificate
sudo certbot certonly --standalone -d lab.belzir.com
```

### 3. Set up Automated Backups

```bash
# Create backup script
cat > ~/backup-dtest.sh << 'EOF'
#!/bin/bash
BACKUP_DIR="$HOME/backups"
DATE=$(date +%Y%m%d-%H%M%S)

mkdir -p $BACKUP_DIR
docker exec dtest-mongo mongodump --out /backup
docker cp dtest-mongo:/backup $BACKUP_DIR/mongodb-backup-$DATE

# Keep only last 7 backups
find $BACKUP_DIR -name "mongodb-backup-*" -type d -mtime +7 -exec rm -rf {} +
EOF

chmod +x ~/backup-dtest.sh

# Add to crontab for daily backups at 2 AM
(crontab -l 2>/dev/null; echo "0 2 * * * $HOME/backup-dtest.sh") | crontab -
```

## Troubleshooting

### Common Issues

1. **Port already in use**:
   ```bash
   sudo netstat -tulpn | grep :3000
   sudo netstat -tulpn | grep :5000
   ```

2. **Container won't start**:
   ```bash
   docker-compose logs [service-name]
   ```

3. **Database connection issues**:
   ```bash
   docker exec -it dtest-mongo mongosh
   ```

4. **Memory issues**:
   ```bash
   free -h
   docker system prune -a
   ```

### Getting Help

- Check container logs: `docker-compose logs -f`
- Verify network connectivity: `docker network ls`
- Check disk space: `df -h`
- Monitor resources: `htop` or `docker stats`

## Quick Deployment Script

For future deployments, you can use this one-liner:

```bash
# Quick deployment command
cd ~/dtest-app && docker-compose pull && docker-compose up -d
```

---

**Your Dtest application is now successfully deployed on lab.belzir.com!**

Access it at:
- **Web**: http://lab.belzir.com:3000
- **API**: http://lab.belzir.com:5000