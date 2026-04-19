# Job Tracker

> AI-powered job application tracker that analyzes your resume against job descriptions using LLM skill extraction to calculate compatibility scores and generate detailed match breakdowns.

## Features

- **Resume upload** — paste text or upload a PDF; skills are extracted automatically by AI
- **Job management** — add job listings with their full descriptions
- **AI skill extraction** — uses Groq (LLaMA 3.3 70B) to extract required skills from both resumes and job postings
- **Compatibility score** — calculates a percentage match between your resume and each job
- **Match breakdown** — shows exactly which skills you have, which you're missing, and a written summary
- **Async processing** — scores are calculated in the background via a queue (BullMQ + Redis), with real-time polling on the frontend
- **Authentication** — JWT-based auth with register and login

## Tech Stack

### Backend (`job-tracker-api`)
- **NestJS** — modular Node.js framework
- **Prisma 7** — ORM with PostgreSQL, using driver adapters
- **BullMQ** — async job queue for AI processing
- **Groq SDK** — LLaMA 3.3 70B for skill extraction (free tier)
- **JWT + Passport** — authentication
- **pdf-parse** — PDF text extraction

### Frontend (`job-tracker-web`)
- **Next.js 15** (App Router)
- **Tailwind CSS**
- **Axios** with JWT interceptor
- **React Context** for auth state

### Infrastructure
- **PostgreSQL 16**
- **Redis 7**
- **Docker Compose** — single command to run everything

## Getting Started

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- A free [Groq API key](https://console.groq.com/)

### Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/Welinton-Rodrigues/job-tracker-web.git
   cd job-tracker-web
   ```

2. Create a `.env` file in the root with your Groq API key:
   ```env
   GROQ_API_KEY=your_groq_api_key_here
   ```

3. Start all services:
   ```bash
   docker compose up -d
   ```

4. Open [http://localhost:3002](http://localhost:3002) in your browser.

That's it. Database migrations run automatically on startup.

### Services

| Service  | URL                    |
|----------|------------------------|
| Frontend | http://localhost:3002  |
| API      | http://localhost:3001  |
| Postgres | localhost:5433         |
| Redis    | localhost:6379         |

## How It Works

```
User uploads resume (PDF or text)
        ↓
API extracts text → saves to DB → queues extraction job
        ↓
BullMQ worker calls Groq AI → extracts skills → saves to resume

User adds job listing
        ↓
API saves job → queues extraction job
        ↓
BullMQ worker calls Groq AI → extracts required skills

User clicks "Verify Match"
        ↓
API creates application → queues match job
        ↓
BullMQ worker compares skills → calculates score + breakdown
        ↓
Frontend polls every 2s → displays result when ready
```

## Project Structure

```
.
├── docker-compose.yml
├── job-tracker-api/        # NestJS backend
│   ├── prisma/             # Schema and migrations
│   ├── src/
│   │   └── modules/
│   │       ├── ai/         # Groq integration
│   │       ├── applications/
│   │       ├── auth/
│   │       ├── jobs/
│   │       ├── queue/      # BullMQ processors
│   │       └── resumes/
│   └── Dockerfile
└── job-tracker-web/        # Next.js frontend
    ├── app/
    │   ├── (app)/          # Authenticated routes
    │   └── (auth)/         # Login / Register
    ├── context/            # Auth context
    ├── lib/                # Axios instance
    └── Dockerfile
```

## Environment Variables

| Variable         | Location              | Description                    |
|------------------|-----------------------|--------------------------------|
| `GROQ_API_KEY`   | `.env` (root)         | Groq API key for AI features   |
| `DATABASE_URL`   | injected by compose   | PostgreSQL connection string   |
| `JWT_SECRET`     | injected by compose   | Change this in production      |
| `REDIS_HOST`     | injected by compose   | Redis host                     |

## License

MIT
