import EventEmitter from "events";

// In-memory fallback event bus and key-value store for seamless zero-dependency local execution
class InMemoryBus extends EventEmitter {
  private cache = new Map<string, { value: string; expiry?: number }>();

  async set(key: string, value: string, mode?: string, ttl?: number) {
    const expiry = ttl ? Date.now() + ttl * 1000 : undefined;
    this.cache.set(key, { value, expiry });
  }

  async get(key: string): Promise<string | null> {
    const item = this.cache.get(key);
    if (!item) return null;
    if (item.expiry && Date.now() > item.expiry) {
      this.cache.delete(key);
      return null;
    }
    return item.value;
  }

  async publish(channel: string, message: string) {
    this.emit(channel, message);
    return 1;
  }
}

const memoryBus = new InMemoryBus();
memoryBus.setMaxListeners(100);

let redisPublisher: any = null;
let redisSubscriber: any = null;
let isRedisAvailable = false;

// Attempt to initialize Redis if REDIS_URL is provided
if (process.env.REDIS_URL) {
  try {
    const Redis = require("ioredis");
    const pub = new Redis(process.env.REDIS_URL, {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      retryStrategy: () => null, // don't infinite retry if offline
    });
    
    pub.connect().then(() => {
      redisPublisher = pub;
      isRedisAvailable = true;
      console.log("[Redis] Connected to Redis cluster/instance");
    }).catch(() => {
      // Quiet fallback
      isRedisAvailable = false;
    });
  } catch {
    isRedisAvailable = false;
  }
}

export const EVENTS = {
  HEARTBEAT: "pulse:heartbeat",
  INCIDENT_CREATED: "pulse:incident:created",
  INCIDENT_UPDATED: "pulse:incident:updated",
  DEPLOYMENT: "pulse:deployment",
  SERVICE_STATUS: "pulse:service:status",
};

export async function publishEvent(channel: string, payload: any) {
  const data = typeof payload === "string" ? payload : JSON.stringify(payload);
  
  // Always emit to local memory bus
  memoryBus.emit(channel, data);

  // If Redis is active, broadcast to Redis Pub/Sub
  if (isRedisAvailable && redisPublisher) {
    try {
      await redisPublisher.publish(channel, data);
    } catch {
      // Fallback handled by memory bus
    }
  }
}

export function subscribeToEvents(channels: string[], callback: (channel: string, data: any) => void): () => void {
  const listeners: { channel: string; fn: (data: string) => void }[] = [];

  for (const ch of channels) {
    const fn = (raw: string) => {
      try {
        const parsed = JSON.parse(raw);
        callback(ch, parsed);
      } catch {
        callback(ch, raw);
      }
    };
    memoryBus.on(ch, fn);
    listeners.push({ channel: ch, fn });
  }

  return () => {
    for (const { channel, fn } of listeners) {
      memoryBus.off(channel, fn);
    }
  };
}

export async function setCachedValue(key: string, value: any, ttlSeconds?: number): Promise<void> {
  const str = JSON.stringify(value);
  if (isRedisAvailable && redisPublisher) {
    try {
      if (ttlSeconds) {
        await redisPublisher.set(key, str, "EX", ttlSeconds);
      } else {
        await redisPublisher.set(key, str);
      }
      return;
    } catch {
      // Fallback
    }
  }
  await memoryBus.set(key, str, "EX", ttlSeconds);
}

export async function getCachedValue<T>(key: string): Promise<T | null> {
  if (isRedisAvailable && redisPublisher) {
    try {
      const res = await redisPublisher.get(key);
      if (res) return JSON.parse(res) as T;
    } catch {
      // Fallback
    }
  }
  const memRes = await memoryBus.get(key);
  if (memRes) {
    try {
      return JSON.parse(memRes) as T;
    } catch {
      return memRes as unknown as T;
    }
  }
  return null;
}
