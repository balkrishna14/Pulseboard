import { describe, it, expect } from "vitest";
import { generateApiKey, hashApiKey } from "../lib/api-keys";

describe("API Key Management Engine", () => {
  it("generates a secure raw key starting with pb_live_", () => {
    const key = generateApiKey();
    expect(key.rawKey).toMatch(/^pb_live_[a-zA-Z0-9_-]+/);
    expect(key.prefix).toBe(key.rawKey.slice(0, 14));
    expect(key.masked).toContain("••••••••");
  });

  it("produces deterministic SHA-256 hashes", () => {
    const rawKey = "pb_live_test_api_key_123456789";
    const hash1 = hashApiKey(rawKey);
    const hash2 = hashApiKey(rawKey);
    expect(hash1).toBe(hash2);
    expect(hash1.length).toBe(64); // SHA-256 hex length
  });
});
