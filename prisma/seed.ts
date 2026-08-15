import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import crypto from "crypto";

const prisma = new PrismaClient();

function hashApiKey(rawKey: string): string {
  return crypto.createHash("sha256").update(rawKey.trim()).digest("hex");
}

async function main() {
  console.log("🌱 Starting database seeding...");

  // Clean existing data
  await prisma.statusPageService.deleteMany();
  await prisma.statusPage.deleteMany();
  await prisma.incidentEvent.deleteMany();
  await prisma.incident.deleteMany();
  await prisma.deployment.deleteMany();
  await prisma.metric.deleteMany();
  await prisma.apiKey.deleteMany();
  await prisma.service.deleteMany();
  await prisma.user.deleteMany();

  // 1. Create Demo User
  const passwordHash = await bcrypt.hash("password123", 10);
  const user = await prisma.user.create({
    data: {
      email: "alex@pulseboard.dev",
      name: "BalKrishna Pandey",
      passwordHash,
      role: "ADMIN",
    },
  });

  console.log(`✓ Created demo user: ${user.email} (password: password123)`);

  // 2. Create 4 Production Services
  const docRevApi = await prisma.service.create({
    data: {
      userId: user.id,
      name: "DocRev API",
      slug: "docrev-api",
      description: "Core high-throughput document processing and transformation engine",
      url: "https://api.docrev.io/health",
      environment: "production",
      status: "degraded",
      monitoringInterval: 30,
      latencyThreshold: 250,
      expectedStatusCode: 200,
      currentLatency: 142.0,
      uptimePercentage: 99.98,
      totalRequests: 284921,
      totalErrors: 1196,
      lastHeartbeatAt: new Date(),
    },
  });

  const authService = await prisma.service.create({
    data: {
      userId: user.id,
      name: "Auth Service",
      slug: "auth-service",
      description: "OAuth2, JWT authentication and session issuance gateway",
      url: "https://auth.docrev.io/healthz",
      environment: "production",
      status: "healthy",
      monitoringInterval: 60,
      latencyThreshold: 150,
      expectedStatusCode: 200,
      currentLatency: 64.0,
      uptimePercentage: 99.99,
      totalRequests: 412050,
      totalErrors: 41,
      lastHeartbeatAt: new Date(),
    },
  });

  const notifWorker = await prisma.service.create({
    data: {
      userId: user.id,
      name: "Notification Worker",
      slug: "notification-worker",
      description: "Async message queue, transactional email and webhook dispatcher",
      url: "https://worker.docrev.io/ping",
      environment: "production",
      status: "healthy",
      monitoringInterval: 60,
      latencyThreshold: 300,
      expectedStatusCode: 200,
      currentLatency: 114.0,
      uptimePercentage: 99.95,
      totalRequests: 98340,
      totalErrors: 49,
      lastHeartbeatAt: new Date(),
    },
  });

  const databaseCluster = await prisma.service.create({
    data: {
      userId: user.id,
      name: "Database Cluster",
      slug: "database-cluster",
      description: "Primary PostgreSQL multi-region cluster with automated read failover",
      url: "https://db-status.internal/health",
      environment: "production",
      status: "healthy",
      monitoringInterval: 15,
      latencyThreshold: 100,
      expectedStatusCode: 200,
      currentLatency: 21.0,
      uptimePercentage: 99.99,
      totalRequests: 890200,
      totalErrors: 89,
      lastHeartbeatAt: new Date(),
    },
  });

  const services = [docRevApi, authService, notifWorker, databaseCluster];

  // 3. Create API Keys for Services
  const demoApiKey = "pb_live_9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d";
  await prisma.apiKey.create({
    data: {
      userId: user.id,
      serviceId: docRevApi.id,
      name: "DocRev Production Key",
      keyPrefix: "pb_live_9a8b7c",
      keyHash: hashApiKey(demoApiKey),
      lastUsedAt: new Date(),
    },
  });

  await prisma.apiKey.create({
    data: {
      userId: user.id,
      name: "Global Master Ingestion Key",
      keyPrefix: "pb_live_master",
      keyHash: hashApiKey("pb_live_master_key_super_secret_for_all_services_2026"),
      lastUsedAt: new Date(),
    },
  });

  // 4. Generate 24 hours of Historical Metrics (every 15 mins = 96 data points per service)
  console.log("Generating 24-hour metric telemetry...");
  const now = Date.now();
  const metricEntries = [];

  for (let i = 96; i >= 0; i--) {
    const timestamp = new Date(now - i * 15 * 60 * 1000);
    const hour = timestamp.getHours();
    // Daily traffic curve (higher in day, lower at night)
    const trafficMultiplier = Math.sin((hour / 24) * Math.PI) * 0.8 + 0.6;

    // DocRev API (with a latency spike in the last hour)
    const isRecentSpike = i <= 4;
    const docRevLatency = isRecentSpike ? 290 + Math.random() * 80 : 75 + Math.sin(i / 5) * 15 + Math.random() * 10;
    const docRevReqs = Math.round((2500 + Math.random() * 600) * trafficMultiplier);
    metricEntries.push({
      serviceId: docRevApi.id,
      responseTime: Number(docRevLatency.toFixed(1)),
      statusCode: isRecentSpike && i === 2 ? 504 : 200,
      errorRate: isRecentSpike ? 2.4 : 0.2,
      requestCount: docRevReqs,
      cpuUsage: isRecentSpike ? 88.5 : 42.1,
      memoryUsage: 64.2,
      region: "us-east-1",
      timestamp,
    });

    // Auth Service (solid ~60ms)
    metricEntries.push({
      serviceId: authService.id,
      responseTime: Number((62 + Math.sin(i / 4) * 8 + Math.random() * 5).toFixed(1)),
      statusCode: 200,
      errorRate: 0.05,
      requestCount: Math.round((4200 + Math.random() * 800) * trafficMultiplier),
      cpuUsage: 35.0,
      memoryUsage: 51.2,
      region: "us-east-1",
      timestamp,
    });

    // Notification Worker (periodic queues ~110ms)
    metricEntries.push({
      serviceId: notifWorker.id,
      responseTime: Number((110 + Math.sin(i / 3) * 20 + Math.random() * 15).toFixed(1)),
      statusCode: 200,
      errorRate: 0.1,
      requestCount: Math.round((1200 + Math.random() * 400) * trafficMultiplier),
      cpuUsage: 48.0,
      memoryUsage: 58.9,
      region: "us-west-2",
      timestamp,
    });

    // Database Cluster (ultra-fast ~20ms)
    metricEntries.push({
      serviceId: databaseCluster.id,
      responseTime: Number((20 + Math.random() * 4).toFixed(1)),
      statusCode: 200,
      errorRate: 0.01,
      requestCount: Math.round((9500 + Math.random() * 1500) * trafficMultiplier),
      cpuUsage: 28.4,
      memoryUsage: 72.0,
      region: "us-east-1",
      timestamp,
    });
  }

  await prisma.metric.createMany({
    data: metricEntries,
  });
  console.log(`✓ Inserted ${metricEntries.length} telemetry metric records`);

  // 5. Create Incidents
  const activeIncident = await prisma.incident.create({
    data: {
      serviceId: docRevApi.id,
      title: "API latency spike & gateway timeouts",
      description: "Automatic detection: Response latency measured at 342ms with intermittent 504 Gateway Timeouts.",
      severity: "high",
      status: "investigating",
      triggeredBy: "auto_latency",
      startedAt: new Date(now - 18 * 60 * 1000), // 18m ago
      events: {
        create: [
          {
            status: "investigating",
            message: "Automated alert triggered: Response time 342ms exceeds 250ms threshold.",
            createdAt: new Date(now - 18 * 60 * 1000),
          },
          {
            status: "identified",
            message: "Identified high memory footprint in worker queue pool following release #8f21ac.",
            createdAt: new Date(now - 10 * 60 * 1000),
          },
        ],
      },
    },
  });

  const resolvedIncident = await prisma.incident.create({
    data: {
      serviceId: databaseCluster.id,
      title: "Connection pool exhaustion under peak load",
      description: "PostgreSQL active connection limit reached threshold 95%, causing transient 40ms connection acquire delays.",
      severity: "medium",
      status: "resolved",
      triggeredBy: "auto_latency",
      startedAt: new Date(now - 2 * 60 * 60 * 1000), // 2 hours ago
      resolvedAt: new Date(now - 1 * 60 * 60 * 1000 - 46 * 60 * 1000), // lasted 14 mins
      rootCause: "Database proxy connection pooler max_connections was underprovisioned during scheduled batch indexing job.",
      events: {
        create: [
          {
            status: "investigating",
            message: "Automated alert: Connection acquire time reached 88ms.",
            createdAt: new Date(now - 2 * 60 * 60 * 1000),
          },
          {
            status: "identified",
            message: "Identified PgBouncer client pool bottleneck.",
            createdAt: new Date(now - 1 * 60 * 60 * 1000 - 55 * 60 * 1000),
          },
          {
            status: "resolved",
            message: "Increased pool size dynamically and restarted idle client pools. Latency stabilized to 21ms.",
            createdAt: new Date(now - 1 * 60 * 60 * 1000 - 46 * 60 * 1000),
          },
        ],
      },
    },
  });

  console.log("✓ Created 2 demo incidents (1 active, 1 resolved)");

  // 6. Create Deployments
  await prisma.deployment.createMany({
    data: [
      {
        serviceId: docRevApi.id,
        commitHash: "8f21ac39",
        commitMessage: "feat(parser): add parallel streaming parser for multipart uploads",
        branch: "main",
        author: "BalKrishna Pandey",
        environment: "production",
        status: "success",
        durationSeconds: 134,
        deployedAt: new Date(now - 45 * 60 * 1000),
      },
      {
        serviceId: authService.id,
        commitHash: "7c91de12",
        commitMessage: "perf(session): cache validated JWTs in Redis cluster",
        branch: "main",
        author: "DevOps Engineer",
        environment: "production",
        status: "success",
        durationSeconds: 108,
        deployedAt: new Date(now - 4 * 60 * 60 * 1000),
      },
      {
        serviceId: notifWorker.id,
        commitHash: "6a12bf84",
        commitMessage: "fix(smtp): retry failed webhook deliveries with exponential backoff",
        branch: "main",
        author: "Backend Lead",
        environment: "production",
        status: "failed",
        durationSeconds: 42,
        deployedAt: new Date(now - 12 * 60 * 60 * 1000),
      },
      {
        serviceId: databaseCluster.id,
        commitHash: "5e43a199",
        commitMessage: "chore(migrations): add composite index on metrics (serviceId, timestamp)",
        branch: "main",
        author: "DBA Team",
        environment: "production",
        status: "success",
        durationSeconds: 185,
        deployedAt: new Date(now - 24 * 60 * 60 * 1000),
      },
    ],
  });

  console.log("✓ Created 4 production deployments");

  // 7. Create Public Status Page
  const statusPage = await prisma.statusPage.create({
    data: {
      userId: user.id,
      title: "PulseBoard Cloud Status",
      slug: "pulse-cloud",
      description: "Official real-time and historical uptime status for PulseBoard Cloud Infrastructure",
      isPublic: true,
      services: {
        create: services.map((s, index) => ({
          serviceId: s.id,
          displayName: s.name,
          displayOrder: index,
        })),
      },
    },
  });

  console.log(`✓ Created public status page: /status/${statusPage.slug}`);
  console.log("🎉 Seeding complete! Login with: alex@pulseboard.dev / password123");
}

main()
  .catch((e) => {
    console.error("Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
