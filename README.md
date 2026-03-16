# Construction & Project-Based ERP System

A comprehensive, cloud-native SaaS ERP platform for end-to-end construction project lifecycle management, designed for SMEs in Singapore and Malaysia.

## 🏗️ Features

### Core Modules
- **Authentication & Authorization** - JWT-based auth with RBAC (6 role types)
- **Organization Management** - Multi-tenant SaaS architecture
- **Project Management** - Complete project lifecycle tracking
- **Budget & Costing** - Real-time cost tracking with variance analysis
- **Material Procurement** - Inventory management with QR/RFID tracking
- **Progress Billing** - Invoice generation with GST/SST calculation
- **Site Management** - Daily logs, task scheduling, field operations
- **Reports & Analytics** - KPI dashboards and custom reports
- **Compliance** - Singapore (GST, InvoiceNow, WSH) & Malaysia (SST, MyInvois, CIDB)

## 🛠️ Tech Stack

### Backend
- **Framework**: Spring Boot 3.2.2
- **Language**: Java 17
- **Database**: MySQL 8.0
- **Security**: Spring Security + JWT
- **ORM**: Spring Data JPA + Hibernate

### Frontend
- **Framework**: React 18 + Vite
- **UI Library**: Material-UI (MUI) v5
- **State Management**: React Context API
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **Charts**: Chart.js + react-chartjs-2

### Infrastructure
- **Containerization**: Docker + Docker Compose
- **Build Tool**: Maven (Backend), npm (Frontend)

## 📋 Prerequisites

- Java 17 or higher
- Node.js 18 or higher
- MySQL 8.0
- Docker & Docker Compose (for containerized deployment)

## 🚀 Quick Start

### Option 1: Local Development

#### Backend Setup
```bash
cd backend
mvn clean install
mvn spring-boot:run
```

Backend will run on `http://localhost:8080`

#### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

Frontend will run on `http://localhost:3000`

#### Database Setup
1. Install MySQL 8.0
2. Create database:
```sql
CREATE DATABASE construction_erp;
```
3. Update `backend/src/main/resources/application.properties` with your MySQL credentials

### Option 2: Docker Deployment

```bash
# Build and start all services
docker-compose up --build

# Access the application
# Frontend: http://localhost:80
# Backend API: http://localhost:8080/api
# Database: localhost:3306
```

## 📁 Project Structure

```
construction-erp/
├── backend/                 # Spring Boot Backend
│   ├── src/main/java/
│   │   └── com/construction/erp/
│   │       ├── auth/        # Authentication & JWT
│   │       ├── organization/# Multi-tenancy
│   │       ├── project/     # Project management
│   │       ├── budget/      # Cost tracking
│   │       ├── inventory/   # Material management
│   │       ├── billing/     # Invoicing
│   │       ├── config/      # Security & CORS config
│   │       └── common/      # Base entities & exceptions
│   └── pom.xml
├── frontend/                # React Frontend
│   ├── src/
│   │   ├── components/      # Reusable components
│   │   ├── pages/           # Page components
│   │   ├── layouts/         # Layout components
│   │   ├── context/         # React Context (Auth)
│   │   ├── theme.js         # MUI Theme
│   │   └── App.jsx
│   └── package.json
└── docker-compose.yml       # Multi-container setup
```

## 🔐 User Roles

1. **SUPER_ADMIN** - System-wide administration
2. **ORG_ADMIN** - Organization management
3. **PROJECT_MANAGER** - Project oversight
4. **SITE_SUPERVISOR** - Field operations
5. **ACCOUNTANT** - Billing & finance
6. **WORKER** - Limited field access

## 🌏 Regional Compliance

### Singapore
- GST (9%) calculation
- InvoiceNow integration (stub)
- WSH compliance
- e-PTW digital permits

### Malaysia
- SST (8%) calculation
- MyInvois integration (stub)
- CIDB standards
- Environmental reporting

## 🔧 Configuration

### Backend (`application.properties`)
- Database credentials
- JWT secret key
- CORS allowed origins
- File upload limits

### Frontend
- API proxy in `vite.config.js`
- Theme customization in `src/theme.js`

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh access token

### Projects (Coming Soon)
- `GET /api/projects` - List projects
- `POST /api/projects` - Create project
- `PUT /api/projects/{id}` - Update project
- `DELETE /api/projects/{id}` - Delete project

## 🧪 Testing

### Backend Tests
```bash
cd backend
mvn test
```

### Frontend Tests
```bash
cd frontend
npm test
```

## 🐳 Production Deployment

### AWS/GCP Deployment Notes
1. Use Singapore or Malaysia regions for low latency
2. Set up RDS/Cloud SQL for MySQL
3. Configure environment variables for production
4. Enable HTTPS with SSL certificates
5. Set up auto-scaling for backend
6. Use CDN for frontend static assets

### Environment Variables
```bash
# Backend
SPRING_DATASOURCE_URL=jdbc:mysql://your-db-host:3306/construction_erp
SPRING_DATASOURCE_USERNAME=your_username
SPRING_DATASOURCE_PASSWORD=your_password
JWT_SECRET=your_production_jwt_secret
```

## 📝 License

Proprietary - All Rights Reserved

## 👥 Support

For support, please contact: support@construction-erp.com

## 🗺️ Roadmap

- [ ] WebSocket real-time notifications
- [ ] Mobile PWA support
- [ ] AI-based cost prediction
- [ ] IoT equipment tracking
- [ ] Advanced analytics dashboard
- [ ] Multi-language support (EN/Malay/Chinese)
- [ ] Offline mode for field operations

---

**Built with ❤️ for the Construction Industry**
