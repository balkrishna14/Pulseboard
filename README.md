# PulseBoard — Real-Time Application Observability & Monitoring Platform

> **Real-time observability for modern applications and microservices.**

PulseBoard is a high-performance, developer-first application monitoring platform built with **Next.js App Router**, **TypeScript**, **Tailwind CSS**, **Prisma**, **Redis**, and **Server-Sent Events (SSE)**. It delivers real-time service health tracking, latency percentile calculations (P50/P95/P99), automatic incident detection, AI-powered root-cause diagnosis, and public status pages.

---

## Architecture Overview

```mermaid
flowchart TD
    subgraph MonitoredInfrastructure["Monitored Services & Microservices"]
        S1["DocRev API (Node/Go)"]
        S2["Auth Service (Python/Rust)"]
        S3["Notification Worker"]
        S4["Database Cluster"]
    end

    subgraph IngestionLayer["Ingestion & Monitoring Engine"]
        HB["POST /api/heartbeat\nAPI Key Auth (pb_live_...)"]
        RULES["Automated Anomaly Rules\n(Latency > Threshold / HTTP 5xx)"]
    end

    subgraph DataLayer["Storage & Cache Layer"]
        DB[("PostgreSQL / SQLite\nPrisma ORM")]
        REDIS[("Redis Cache & Pub/Sub\n(In-Memory Fallback)")]
    end

    subgraph RealTimeStream["Real-Time Streaming Engine"]
        SSE["Server-Sent Events Stream\nGET /api/events"]
    end

    subgraph ClientUI["PulseBoard Developer Console"]
        DASH["Overview Dashboard\n(Recharts Telemetry)"]
        SVC["Service Detail (P50/P95/P99)"]
        INC["Incident Triage & AI Root Cause"]
        STATUS["Public Status Page (/status/:slug)"]
    end

    S1 -->|Telemetry Ping| HB
    S2 -->|Telemetry Ping| HB
    S3 -->|Telemetry Ping| HB
    S4 -->|Telemetry Ping| HB

    HB --> RULES
    RULES -->|Store Metric & Update State| DB
    RULES -->|Cache Service State| REDIS
    RULES -->|Publish Anomaly Alert| REDIS

    REDIS -->|Pub/Sub Event Bus| SSE
    SSE -->|Instant UI Updates| DASH
    SSE -->|Live Feed Updates| ClientUI

    DB -->|Fetch History & Percentiles| ClientUI
```

---

## Key Features

### 1. Real-Time Telemetry & Live Event Stream
- **Sub-50ms Telemetry Ingestion**: `POST /api/heartbeat` processes response times, status codes, CPU/memory stats, and region tags.
- **Server-Sent Events (SSE)**: Clients connect to `/api/events` for instant live updates without browser polling overhead or WebSocket connection churn.
- **Interactive Live Feed**: Live stream of health check results, deployment notifications, and auto-incident alerts.

### 2. High-Precision Performance Metrics
- **Interactive Recharts Analytics**: Dynamic time-series graphs for **Requests**, **Errors**, and **Latency** across flexible intervals (`1h`, `6h`, `24h`, `7d`, `30d`).
- **Percentile Benchmarking**: Automated P50, P95, and P99 latency percentile calculations per service.

### 3. Automated Incident Detection & AI Root-Cause Analysis
- **Dynamic Threshold Rules**: Services automatically transition to `degraded` or `down` when response latency exceeds configured SLAs or when HTTP 5xx errors occur.
- **Self-Healing Resolution**: Incidents automatically resolve when service health returns to normal operational parameters.
- **AI Incident Assistant**: Context-aware root cause analysis correlating metric anomalies with recent deployment commits and database connection bottlenecks.

### 4. Public Status Pages
- **Decoupled Customer Portals**: Clean, zero-auth public status pages (`/status/[slug]`).
- **90-Day Availability Bars**: Interactive day-by-day availability visualization with tooltips, uptime percentages, and active incident announcements.

### 5. Multi-Language SDK Snippets
- Pre-generated integration code snippets in **cURL**, **Node.js/Express**, **Python/FastAPI**, and **Go (Golang)**.

### 6. Secure API Key Management
- Cryptographically secure API keys prefixed with `pb_live_`.
- Hashed using SHA-256 in storage; raw keys shown only once with rotation and revocation capabilities.

---

## Architectural & System Design Decisions

### Why PostgreSQL + Prisma?
- **Relational Integrity**: Observability data requires strict relationships between `Users`, `Services`, `ApiKeys`, `Metrics`, `Incidents`, and `Deployments`.
- **Indexing & Time-Series Filtering**: Composite indexes on `(serviceId, timestamp)` enable lightning-fast range queries over millions of metric data points.
- **Prisma Type Safety**: End-to-end TypeScript types prevent runtime schema mismatches.

### Why Redis?
- **Hot-State Caching**: Current service latencies and health flags are cached in Redis to eliminate database read bottlenecks during high-frequency telemetry queries.
- **Pub/Sub Distribution**: Redis Pub/Sub multiplexes heartbeat events across horizontally scaled Next.js application instances before broadcasting to connected SSE clients.
- **Zero-Dependency Dev Fallback**: Built-in in-memory event bus ensures development works seamlessly even without a running Redis server.

### Why Server-Sent Events (SSE) instead of WebSockets?
- **Unidirectional Push**: Monitoring dashboards only need server-to-client updates; HTTP POST handles client-to-server data ingestion.
- **Standard HTTP/2 Multiplexing**: SSE operates over standard HTTP/2, traverses enterprise firewalls/proxies without WebSocket upgrade failures, and provides automatic reconnection out of the box.

### Why Next.js Server Components?
- **Server-Side Data Hydration**: Service configurations and 90-day status pages render on the server for zero client bundle bloat and instant First Contentful Paint (FCP).
- **Security**: Sensitive database queries and API key validation remain strictly on the server.

---

## Quickstart & Local Setup

### Prerequisites
- Node.js 18+ (tested on Node.js 22 & 24)
- npm or pnpm

### 1. Clone & Install
```bash
git clone https://github.com/your-username/pulseboard.git
cd pulseboard
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env
```

### 3. Initialize Database & Seed Demo Data
```bash
npm run prisma:push
npm run prisma:seed
```

> **Demo Credentials:**
> - Email: `alex@pulseboard.dev`
> - Password: `password123`

### 4. Start Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to access PulseBoard.

### 5. Run Live Traffic Simulation (Optional)
In a separate terminal tab, run the traffic simulator to feed real-time continuous telemetry:
```bash
npm run simulate
```

---

## Docker Setup

Run the full stack (Next.js App + PostgreSQL + Redis) using Docker Compose:

```bash
docker compose up --build -d
```

Access the dashboard at `http://localhost:3000`.

---

## Running Tests

Run the automated test suite with Vitest:

```bash
npm test
```

---

## API Documentation

### Ingest Heartbeat
```bash
POST /api/heartbeat
Authorization: Bearer pb_live_••••••••••••••••••••••••
Content-Type: application/json

{
  "serviceId": "docrev-api",
  "responseTime": 82,
  "statusCode": 200,
  "region": "us-east-1"
}
```

### Query Metrics
```bash
GET /api/metrics?range=24h&serviceId=docrev-api
```

### Public Status Page
```bash
GET /api/status/pulse-cloud
```

---

## Project Structure

```text
Pulseboard/
├── app/
│   ├── (marketing)/page.tsx          # Landing page with interactive hero
│   ├── (auth)/login/page.tsx         # Login with demo autofill
│   ├── (auth)/register/page.tsx      # User registration
│   ├── dashboard/                    # Observability console
│   │   ├── page.tsx                  # Overview (KPIs, Charts, Live Feed)
│   │   ├── services/                 # Services catalog & details
│   │   ├── metrics/                  # Cross-service metrics explorer
│   │   ├── incidents/                # Incident management & AI analysis
│   │   ├── deployments/              # Release logs & CI/CD integration
│   │   ├── status-pages/             # Public status page manager
│   │   ├── docs/                     # Interactive API documentation
│   │   └── settings/                 # API keys & preferences
│   ├── status/[slug]/page.tsx        # Zero-auth public status page
│   └── api/                          # REST & SSE Route Handlers
├── components/                       # Modular UI, charts, and navigation
├── lib/                              # Monitoring engine, Auth, Redis, Prisma
├── prisma/                           # Schema and database seed scripts
├── test/                             # Automated unit test suite
├── Dockerfile                        # Multi-stage production container
└── docker-compose.yml                # Next.js + PostgreSQL + Redis stack
```

---

## License
MIT License. Built for high-reliability application monitoring.
