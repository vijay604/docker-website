# AuraScheduler — Production-Ready Appointment & Booking Scheduler

[![Docker Compose](https://img.shields.io/badge/Docker-Compose-2496ED?style=flat&logo=docker&logoColor=white)](https://www.docker.com/)
[![React 18](https://img.shields.io/badge/React-18-61DAFB?style=flat&logo=react&logoColor=black)](https://react.dev/)
[![Express.js](https://img.shields.io/badge/Express.js-Backend-000000?style=flat&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB Atlas](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=flat&logo=mongodb&logoColor=white)](https://www.mongodb.com/atlas)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38B2AC?style=flat&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![AWS Ready](https://img.shields.io/badge/AWS-EC2%20%7C%20ECS%20Fargate-FF9900?style=flat&logo=amazon-aws&logoColor=white)](https://aws.amazon.com/)

A modern, full-stack **Appointment & Booking Scheduler** web application tailored for **Clinics**, **Salons**, and **Wellness Studios**. Engineered with automated slot-overlap conflict prevention, resilient MongoDB Atlas connectivity, Docker containerization, and AWS deployment automation.

---

## Table of Contents
1. [Architecture Overview](#architecture-overview)
2. [Monorepo Directory Structure](#monorepo-directory-structure)
3. [Database Schema (MongoDB Atlas + Mongoose)](#database-schema-mongodb-atlas--mongoose)
4. [Double-Booking Prevention Logic](#double-booking-prevention-logic)
5. [REST API Documentation](#rest-api-documentation)
6. [Local Development Setup](#local-development-setup)
7. [Docker Compose Execution](#docker-compose-execution)
8. [Database Seeding](#database-seeding)
9. [AWS Deployment: EC2 (Ubuntu 24.04 LTS)](#aws-deployment-ec2-ubuntu-2404-lts)
10. [AWS Deployment: ECS (Fargate) + ECR + ALB](#aws-deployment-ecs-fargate--ecr--alb)
11. [SSL/HTTPS Setup (Certbot & AWS ACM)](#sslhttps-setup-certbot--aws-acm)

---

## Architecture Overview

```
                                      [ Internet / Client Browser ]
                                                    |
                                            Port 80 (HTTP / SSL)
                                                    v
                                      +---------------------------+
                                      |    Nginx Reverse Proxy    |
                                      |     (Frontend Docker)     |
                                      +-------------+-------------+
                                                    |
                       +----------------------------+----------------------------+
                       |                                                         |
                       v                                                         v
          [ / (Static Assets) ]                                     [ /api/* (Reverse Proxy) ]
         React (Vite) Single Page                                                |
          Modern Dashboard & Modals                                              v
                                                                   +---------------------------+
                                                                   |    Node.js / Express      |
                                                                   |     (Backend Docker)      |
                                                                   |         Port 5000         |
                                                                   +-------------+-------------+
                                                                                 |
                                                                                 | Mongoose ODM / TLS
                                                                                 v
                                                                   +---------------------------+
                                                                   |    MongoDB Atlas Cloud    |
                                                                   |      Database Cluster     |
                                                                   +---------------------------+
```

---

## Monorepo Directory Structure

```
.
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                 # Atlas connection with retry & graceful shutdown
│   │   ├── controllers/
│   │   │   ├── appointmentController.js # CRUD, conflict checks, status patch
│   │   │   ├── clientController.js      # CRUD, search, appointment history
│   │   │   ├── dashboardController.js   # KPI aggregation & today's schedule
│   │   │   ├── healthController.js      # 200/503 health check with DB state
│   │   │   └── serviceController.js    # CRUD, categories, active toggle
│   │   ├── middleware/
│   │   │   ├── errorHandler.js       # Centralized error & 404 handler
│   │   │   └── validator.js          # Input validations & ObjectId checks
│   │   ├── models/
│   │   │   ├── Appointment.js        # Compound indexed appointment schema
│   │   │   ├── Client.js             # Unique email indexed client schema
│   │   │   └── Service.js            # Services with duration and pricing
│   │   ├── routes/
│   │   │   ├── appointmentRoutes.js
│   │   │   ├── clientRoutes.js
│   │   │   ├── dashboardRoutes.js
│   │   │   ├── healthRoutes.js
│   │   │   └── serviceRoutes.js
│   │   ├── scripts/
│   │   │   └── seed.js               # Sample data generator (npm run seed)
│   │   ├── utils/
│   │   │   └── overlapChecker.js     # Slot collision detection engine
│   │   ├── app.js                    # Express app configuration & middleware
│   │   └── server.js                 # HTTP listener & signal handlers
│   ├── .dockerignore
│   ├── .env.example
│   ├── Dockerfile                    # Node 20 Alpine, non-root user, healthcheck
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── apiClient.js          # Universal fetch layer & error wrapper
│   │   ├── components/
│   │   │   ├── ConfirmModal.jsx      # Reusable confirmation dialog
│   │   │   ├── EmptyState.jsx        # Illustrated empty states
│   │   │   ├── LoadingSpinner.jsx    # Smooth SVG loader
│   │   │   ├── Navbar.jsx            # Live DB status badge & quick booking trigger
│   │   │   ├── Sidebar.jsx           # Responsive navigation tabs
│   │   │   ├── StatsCard.jsx         # Executive KPI summary card
│   │   │   └── Toast.jsx             # Toast notification provider & alerts
│   │   ├── modals/
│   │   │   ├── AppointmentModal.jsx  # Booking modal with auto end-time calculation
│   │   │   ├── ClientHistoryModal.jsx# Client booking history inspection
│   │   │   ├── ClientModal.jsx       # Client registration & editing
│   │   │   └── ServiceModal.jsx      # Service catalog management
│   │   ├── views/
│   │   │   ├── AppointmentsView.jsx  # Calendar & table views, filters, actions
│   │   │   ├── ClientsView.jsx       # Searchable directory & booking history
│   │   │   ├── DashboardView.jsx     # Executive overview & today's schedule
│   │   │   └── ServicesView.jsx      # Categorized catalog & active switches
│   │   ├── App.jsx                   # Main layout & modal controller
│   │   ├── index.css                 # Tailwind typography & styles
│   │   └── main.jsx                  # React DOM mount point
│   ├── .dockerignore
│   ├── Dockerfile                    # Multi-stage Node builder + Nginx Alpine
│   ├── index.html
│   ├── nginx.conf                    # SPA routing + API reverse-proxy configuration
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── .env.example                      # Root environment variables template
├── deploy-aws.sh                     # Automated Ubuntu 24.04 LTS deployment script
├── docker-compose.yml                # Production multi-container orchestrator
└── README.md                         # Detailed documentation
```

---

## Database Schema (MongoDB Atlas + Mongoose)

### 1. `Service`
| Field | Type | Attributes | Description |
|---|---|---|---|
| `name` | String | Required, Trim | Name of service (e.g., "Comprehensive Dental Cleaning") |
| `category` | String | Required, Indexed | Category: Clinic, Salon, Studio, etc. |
| `durationMinutes`| Number | Required, Min: 5 | Duration in minutes (e.g., 30, 45, 60) |
| `price` | Number | Required, Min: 0 | Fee in USD |
| `isActive` | Boolean | Default: `true` | Active status toggle |
| `createdAt` / `updatedAt` | Date | Timestamps | Auto-generated |

### 2. `Client`
| Field | Type | Attributes | Description |
|---|---|---|---|
| `fullName` | String | Required, Trim | Client's full name |
| `email` | String | Required, Unique, Lowercase | Unique contact email |
| `phone` | String | Required, Trim | Primary contact telephone |
| `notes` | String | Optional | Special requests, skin sensitivities, medical history |
| `createdAt` / `updatedAt` | Date | Timestamps | Auto-generated |

### 3. `Appointment`
| Field | Type | Attributes | Description |
|---|---|---|---|
| `client` | ObjectId | Ref: `Client`, Required | Assigned client reference |
| `service` | ObjectId | Ref: `Service`, Required | Booked service reference |
| `staffName` | String | Required, Default: "General Staff" | Assigned professional |
| `appointmentDate` | Date | Required, Indexed | Start timestamp of appointment |
| `endTime` | Date | Required, Indexed | Auto-calculated: `appointmentDate` + `service.durationMinutes` |
| `status` | String | Enum: `['Scheduled', 'Completed', 'Cancelled', 'No-Show']` | Default: `'Scheduled'` |
| `notes` | String | Optional | Appointment instructions |
| `createdAt` / `updatedAt` | Date | Timestamps | Auto-generated |

**Compound Index**:
`{ staffName: 1, appointmentDate: 1, endTime: 1, status: 1 }` enables sub-millisecond slot conflict lookups across thousands of simultaneous records.

---

## Double-Booking Prevention Logic

To maintain strict scheduling integrity, the system prevents double-booking for the same staff member. 

Two appointments $A$ and $B$ collide if and only if:
$$\text{Start}_A < \text{End}_B \quad \text{AND} \quad \text{End}_A > \text{Start}_B$$

When an appointment is created or updated:
1. The server loads the service duration and calculates `endTime = new Date(start.getTime() + durationMinutes * 60000)`.
2. The conflict detection engine queries:
   ```javascript
   {
     staffName: new RegExp(`^${staffName.trim()}$`, 'i'),
     status: 'Scheduled',
     appointmentDate: { $lt: endTime },
     endTime: { $gt: appointmentDate },
     _id: { $ne: currentAppointmentId } // Excluded when editing
   }
   ```
3. If an overlapping scheduled slot exists, the API rejects the request with **HTTP 409 Conflict**:
   ```json
   {
     "success": false,
     "conflict": true,
     "message": "Schedule conflict: Staff \"Marcus Rivera\" is already booked from 10:00 AM to 10:45 AM for Haircut & Styling."
   }
   ```
4. The React UI highlights the conflict in real-time with an alert banner.

---

## REST API Documentation

### Health & Monitoring
- `GET /api/health`
  - Returns: `200 OK` (when MongoDB is connected) or `503 Service Unavailable`.
  - Body:
    ```json
    {
      "status": "healthy",
      "timestamp": "2026-11-25T12:00:00.000Z",
      "uptimeSeconds": 1420,
      "environment": "production",
      "database": {
        "type": "MongoDB Atlas",
        "status": "connected",
        "connected": true
      },
      "version": "1.0.0"
    }
    ```

### Dashboard Analytics
- `GET /api/dashboard/stats`
  - Returns counts: `todayAppointments`, `scheduled`, `completed`, `cancelled`, `totalClients`, `estimatedRevenue`, `completedRevenue`, and `todaySchedule` (populated array).

### Services Catalog
- `GET /api/services` (Optional query: `?activeOnly=true`)
- `GET /api/services/:id`
- `POST /api/services`
  - Body: `{ "name": "Dental Exam", "category": "Clinic", "durationMinutes": 30, "price": 80, "isActive": true }`
- `PUT /api/services/:id`
- `DELETE /api/services/:id`

### Clients Directory
- `GET /api/clients` (Optional query: `?search=elena`)
- `GET /api/clients/:id`
- `GET /api/clients/:id/appointments` (Client booking history)
- `POST /api/clients`
  - Body: `{ "fullName": "Alex Smith", "email": "alex@example.com", "phone": "+1 555-0192", "notes": "Prefers morning" }`
- `PUT /api/clients/:id`
- `DELETE /api/clients/:id` (Cascades to remove related appointments)

### Appointments
- `GET /api/appointments` (Filters: `date=YYYY-MM-DD`, `status=Scheduled`, `staffName=Marcus`, `clientId=...`)
- `GET /api/appointments/:id`
- `POST /api/appointments`
  - Body: `{ "client": "<ID>", "service": "<ID>", "staffName": "Dr. Elena", "appointmentDate": "2026-11-26T09:00:00Z", "notes": "Checkup" }`
  - Response: `201 Created` or `409 Conflict`
- `PUT /api/appointments/:id`
- `PATCH /api/appointments/:id/status`
  - Body: `{ "status": "Completed" | "Cancelled" | "Scheduled" | "No-Show" }`
- `DELETE /api/appointments/:id`

---

## Local Development Setup

### Prerequisites
- Node.js >= 18
- MongoDB Atlas cluster or local MongoDB instance

### 1. Configure Environment
Create `.env` in the root or `/backend`:
```bash
cp .env.example .env
```
Ensure `MONGODB_URI` contains your connection string:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.mongodb.net/booking_scheduler?retryWrites=true&w=majority
CORS_ORIGIN=http://localhost:3000
VITE_API_BASE_URL=/api
```

### 2. Run Backend
```bash
cd backend
npm install
npm run seed     # Populate sample clinic, salon, and studio records
npm run dev      # Starts Express on http://localhost:5000
```

### 3. Run Frontend
In a separate terminal:
```bash
cd frontend
npm install
npm run dev      # Starts Vite on http://localhost:3000
```

---

## Docker Compose Execution

Deploy the full stack locally with a single command:

```bash
# 1. Ensure .env has your MONGODB_URI configured
cp .env.example .env

# 2. Build and start containers
docker compose up --build -d

# 3. Check container status
docker compose ps

# 4. View logs
docker compose logs -f
```

- **Frontend App**: [http://localhost](http://localhost)
- **API Health**: [http://localhost/api/health](http://localhost/api/health)
- **Direct Backend**: [http://localhost:5000/api/health](http://localhost:5000/api/health)

---

## Database Seeding

Populate rich sample data (services, clients, past/today/future appointments with no conflicts):

```bash
# Option A: Inside running Docker container
docker compose exec backend npm run seed

# Option B: Directly from backend folder
cd backend
npm run seed
```

---

## AWS Deployment: EC2 (Ubuntu 24.04 LTS)

### Step 1: Launch EC2 Instance
1. In the **AWS Management Console**, navigate to **EC2** -> **Launch Instance**.
2. **Name**: `AuraScheduler-Production`.
3. **AMI**: `Ubuntu Server 24.04 LTS (HVM), SSD Volume Type` (64-bit x86 or ARM).
4. **Instance Type**: `t3.small` or `t3.medium` (recommended for production build memory headroom).
5. **Key Pair**: Select or create an SSH `.pem` key.
6. **Network Settings (Security Group)**:
   - Allow **SSH (Port 22)** from `My IP`.
   - Allow **HTTP (Port 80)** from `Anywhere (0.0.0.0/0)`.
   - Allow **HTTPS (Port 443)** from `Anywhere (0.0.0.0/0)`.
7. **Storage**: 20 GiB gp3.
8. Click **Launch Instance**.
9. (Recommended) Allocate an **Elastic IP** and associate it with the EC2 instance so the IP address remains static across restarts.

### Step 2: Configure MongoDB Atlas Network Access
1. Open [MongoDB Atlas](https://cloud.mongodb.com/).
2. Navigate to **Security** -> **Network Access**.
3. Click **Add IP Address**.
4. Enter your EC2 **Public IPv4 Address** (or Elastic IP).
5. Ensure your Database User has read/write privileges on the `booking_scheduler` database.

### Step 3: Deploy using `deploy-aws.sh`
1. Connect to your instance via SSH:
   ```bash
   ssh -i your-key.pem ubuntu@<EC2-PUBLIC-IP>
   ```
2. Clone your repository:
   ```bash
   git clone <YOUR-GIT-REPO-URL> app
   cd app
   ```
3. Run the automated deployment script:
   ```bash
   chmod +x deploy-aws.sh
   ./deploy-aws.sh
   ```
4. The script automatically:
   - Installs Docker & Docker Compose plugin.
   - Configures the UFW firewall.
   - Prompts for or verifies `.env`.
   - Executes `docker compose up -d --build`.
   - Validates `/api/health`.

---

## AWS Deployment: ECS (Fargate) + ECR + ALB

For enterprise setups requiring auto-scaling and zero-server maintenance:

```
[ Route 53 DNS ] ---> [ Application Load Balancer (ALB) ]
                                  |
            +---------------------+---------------------+
            | (Path: /api/*)                            | (Path: /*)
            v                                           v
   [ Target Group: Backend ]                   [ Target Group: Frontend ]
    ECS Fargate Task (Port 5000)                ECS Fargate Task (Port 80)
    Health: /api/health                         Health: /
```

### Step 1: Push Images to Amazon ECR
```bash
# Authenticate Docker to AWS ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <AWS_ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com

# Create repositories
aws ecr create-repository --repository-name scheduler-backend
aws ecr create-repository --repository-name scheduler-frontend

# Build, tag, and push backend
docker build -t scheduler-backend ./backend
docker tag scheduler-backend:latest <AWS_ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/scheduler-backend:latest
docker push <AWS_ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/scheduler-backend:latest

# Build, tag, and push frontend
docker build -t scheduler-frontend ./frontend
docker tag scheduler-frontend:latest <AWS_ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/scheduler-frontend:latest
docker push <AWS_ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/scheduler-frontend:latest
```

### Step 2: Configure Application Load Balancer (ALB)
1. **Target Group 1 (Backend)**: Target type `IP`, protocol `HTTP`, port `5000`. Set Health check path to `/api/health` with `HTTP 200` success code.
2. **Target Group 2 (Frontend)**: Target type `IP`, protocol `HTTP`, port `80`. Health check path `/`.
3. **Listener Rules**:
   - Priority 1: Path pattern `/api/*` -> Forward to `Target Group 1 (Backend)`.
   - Default Rule: Path pattern `/*` -> Forward to `Target Group 2 (Frontend)`.

### Step 3: Create ECS Task Definitions & Service
1. Create an **ECS Cluster** (Networking only / Fargate).
2. Create Task Definitions referencing the ECR images. Store `MONGODB_URI` securely in **AWS Secrets Manager** or **SSM Parameter Store** and inject as an environment secret into the task.
3. Configure the ECS Service to register tasks with the ALB Target Groups.

---

## SSL/HTTPS Setup (Certbot & AWS ACM)

### Option A: Certbot (For EC2 Deployment)
If your domain's DNS `A` record points to your EC2 instance:
```bash
# Install Certbot and the Nginx plugin
sudo apt-get install -y certbot python3-certbot-nginx

# Obtain and configure SSL certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Test automatic renewal
sudo certbot renew --dry-run
```

### Option B: AWS ACM + CloudFront / ALB (For ECS or EC2 with ALB)
1. In **AWS Certificate Manager (ACM)**, request a public certificate for your domain (`*.yourdomain.com` and `yourdomain.com`).
2. Complete DNS validation in Route 53.
3. Add an **HTTPS (Port 443)** listener to your ALB and attach the ACM certificate.
4. Add an HTTP (Port 80) redirect action to automatically redirect all traffic to HTTPS.

---

## License
MIT License. Built for production deployment.
