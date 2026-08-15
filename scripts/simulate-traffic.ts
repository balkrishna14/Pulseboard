import { PrismaClient } from "@prisma/client";
import { processHeartbeatAndIncidents } from "../lib/monitoring";

const prisma = new PrismaClient();

async function runTrafficSimulator() {
  console.log("⚡ PulseBoard Real-Time Traffic Simulator started...");
  console.log("Press Ctrl+C to terminate simulation.\n");

  const services = await prisma.service.findMany();
  if (services.length === 0) {
    console.log("❌ No services found. Please run 'npm run prisma:seed' first.");
    process.exit(1);
  }

  let counter = 0;

  setInterval(async () => {
    counter++;
    const service = services[Math.floor(Math.random() * services.length)];
    
    // Occasionally simulate a high latency spike or error every 25 pings
    const isSpike = counter % 25 === 0;
    const isError = counter % 40 === 0;

    const latency = isSpike
      ? service.latencyThreshold + 180 + Math.random() * 100
      : Math.round(service.currentLatency * (0.8 + Math.random() * 0.4));

    const statusCode = isError ? 500 : 200;

    try {
      await processHeartbeatAndIncidents(service.id, {
        responseTime: latency,
        statusCode,
        requestCount: Math.round(50 + Math.random() * 150),
        region: "us-east-1",
      });

      const icon = statusCode >= 500 ? "🔴" : latency > service.latencyThreshold ? "⚠️ " : "🟢";
      console.log(
        `${icon} [${new Date().toLocaleTimeString()}] ${service.name.padEnd(20)} | Latency: ${latency}ms | HTTP ${statusCode}`
      );
    } catch (e: any) {
      console.error("Simulation error:", e.message);
    }
  }, 2500); // ping every 2.5 seconds
}

runTrafficSimulator();
