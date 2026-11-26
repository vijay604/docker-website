#!/usr/bin/env bash
# ==============================================================================
# AuraScheduler - Automated AWS EC2 Deployment Script (Ubuntu 24.04 LTS)
# ==============================================================================
# Usage:
#   chmod +x deploy-aws.sh
#   ./deploy-aws.sh
# ==============================================================================

set -euo pipefail

# Color formatting
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

log_info() {
    echo -e "${CYAN}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1" >&2
}

echo -e "${BLUE}"
cat << "EOF"
    ___                          ____       __              __      __          
   /   | __  ___________ _      / __/____  / /_  ___  ____/ /_  __/ /___  _____
  / /| |/ / / / ___/ __ `/_____/ /_/ ___/ / __ \/ _ \/ __  / / / / / __ \/ ___/
 / ___ / /_/ / /  / /_/ /_____/ __/ /__  / / / /  __/ /_/ / /_/ / / /_/ / /    
/_/  |_\__,_/_/   \__,_/     /_/  \___/ /_/ /_/\___/\__,_/\__,_/_/\____/_/     
           Production AWS EC2 Deployment Automation (Ubuntu 24.04 LTS)
EOF
echo -e "${NC}"

# Check for root / sudo privileges
if [ "$EUID" -ne 0 ]; then
    log_warning "This script requires superuser privileges to install Docker and configure firewall rules."
    log_info "Re-running script with sudo..."
    exec sudo bash "$0" "$@"
fi

# 1. System Update & Prerequisites
log_info "Step 1/6: Updating Ubuntu system packages and dependencies..."
apt-get update -y
apt-get install -y ca-certificates curl gnupg lsb-release ufw jq wget git

# 2. Install Docker Engine & Compose Plugin (Official Docker Repository)
log_info "Step 2/6: Checking and installing Docker & Docker Compose..."
if ! command -v docker &> /dev/null; then
    log_info "Docker not found. Installing official Docker Engine for Ubuntu..."
    install -m 0755 -d /etc/apt/keyrings
    curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
    chmod a+r /etc/apt/keyrings/docker.asc

    echo \
      "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu \
      $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
      tee /etc/apt/sources.list.d/docker.list > /dev/null

    apt-get update -y
    apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
    systemctl enable docker
    systemctl start docker
    log_success "Docker installed successfully."
else
    log_success "Docker is already installed ($(docker --version))."
fi

# Allow non-root users (like 'ubuntu') to interact with Docker
REAL_USER=${SUDO_USER:-$USER}
if [ "$REAL_USER" != "root" ]; then
    usermod -aG docker "$REAL_USER" || true
    log_info "Added user '$REAL_USER' to docker group."
fi

# 3. Configure UFW Firewall (Security group complement)
log_info "Step 3/6: Configuring firewall rules for HTTP, HTTPS, and SSH..."
ufw allow 22/tcp comment 'SSH'
ufw allow 80/tcp comment 'HTTP Nginx'
ufw allow 443/tcp comment 'HTTPS SSL'
ufw --force enable || true
log_success "Firewall rules active (Ports 22, 80, 443 allowed)."

# 4. Environment File (.env) Verification
log_info "Step 4/6: Verifying production environment configuration (.env)..."
if [ ! -f ".env" ]; then
    if [ -f ".env.example" ]; then
        cp .env.example .env
        log_warning "Created .env from .env.example. PLEASE UPDATE YOUR MONGODB_URI IN .env!"
    else
        cat << 'ENVFILE' > .env
PORT=5000
NODE_ENV=production
MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.mongodb.net/booking_scheduler?retryWrites=true&w=majority
CORS_ORIGIN=http://localhost
VITE_API_BASE_URL=/api
ENVFILE
        log_warning "Generated new .env template."
    fi

    echo -e "${YELLOW}------------------------------------------------------------${NC}"
    echo -e "${YELLOW}IMPORTANT: Ensure your MongoDB Atlas connection string is set!${NC}"
    echo -e "${YELLOW}Run 'nano .env' to update MONGODB_URI, then re-run this script.${NC}"
    echo -e "${YELLOW}------------------------------------------------------------${NC}"
fi

# 5. Build and Launch Containers
log_info "Step 5/6: Building images and deploying containers via Docker Compose..."
docker compose down --remove-orphans || true
docker compose up -d --build

log_info "Waiting for backend healthcheck to report healthy..."
ATTEMPTS=0
MAX_ATTEMPTS=20
HEALTHY=false

while [ $ATTEMPTS -lt $MAX_ATTEMPTS ]; do
    sleep 3
    ATTEMPTS=$((ATTEMPTS+1))
    
    # Check container status
    BACKEND_STATUS=$(docker inspect --format='{{json .State.Health.Status}}' booking_scheduler_backend 2>/dev/null || echo '"unknown"')
    
    if [ "$BACKEND_STATUS" = '"healthy"' ]; then
        HEALTHY=true
        break
    fi
    echo -n "."
done
echo ""

if [ "$HEALTHY" = true ]; then
    log_success "Backend service reported healthy!"
else
    log_warning "Backend container is still starting or awaiting Atlas connection."
    log_info "Check logs with: docker compose logs backend"
fi

# 6. Verification & Next Steps
PUBLIC_IP=$(curl -s https://checkip.amazonaws.com || curl -s ifconfig.me || echo "<YOUR-EC2-PUBLIC-IP>")

echo -e "\n${GREEN}================================================================${NC}"
echo -e "${GREEN}🎉 Deployment successfully completed!${NC}"
echo -e "${GREEN}================================================================${NC}"
echo -e "Access your application at:  ${CYAN}http://${PUBLIC_IP}${NC}"
echo -e "Backend Healthcheck at:      ${CYAN}http://${PUBLIC_IP}/api/health${NC}"
echo -e ""
echo -e "Useful Commands:"
echo -e "  - View live logs:          ${YELLOW}docker compose logs -f${NC}"
echo -e "  - View container status:   ${YELLOW}docker compose ps${NC}"
echo -e "  - Seed sample database:    ${YELLOW}docker compose exec backend npm run seed${NC}"
echo -e "  - Restart services:        ${YELLOW}docker compose restart${NC}"
echo -e ""
echo -e "MongoDB Atlas Checklist:"
echo -e "  - Go to MongoDB Atlas -> Network Access."
echo -e "  - Add this EC2 Public IP (${PUBLIC_IP}) to the IP Access List."
echo -e ""
echo -e "Setting up HTTPS / SSL (Certbot):"
echo -e "  - If pointing a domain name, run:"
echo -e "    ${CYAN}apt-get install -y certbot python3-certbot-nginx${NC}"
echo -e "    ${CYAN}certbot --nginx -d yourdomain.com${NC}"
echo -e "${GREEN}================================================================${NC}"
