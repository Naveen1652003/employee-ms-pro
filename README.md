# E-Commerce Platform MVP

This project is a full-stack e-commerce application built with React (Spring Design), Node.js (Express), and PostgreSQL.

## Prerequisites
- Docker & Docker Compose
- Node.js (v18+)

## Getting Started

### Using Docker (Recommended)
1. Clone the repository.
2. Run `docker-compose up --build`.
3. The frontend will be available at `http://localhost:3000`.
4. The backend API will be available at `http://localhost:5000`.

### Manual Local Setup

#### Backend
1. `cd backend`
2. `npm install`
3. Configure `.env` with your PostgreSQL credentials.
4. `node index.js`

#### Frontend
1. `cd frontend`
2. `npm install`
3. `npm run dev`

## Default Admin Credentials
- Register an account via `POST /api/auth/register` (in MVP phase).
- Or use the seed script (to be implemented).

## Features Implemented
- **MVC Architecture** on Backend.
- **JWT Auth** with bcrypt password hashing.
- **Ant Design** UI components.
- **Dockerized** mult-container setup.
- **Database Schema** defined with Sequelize.
