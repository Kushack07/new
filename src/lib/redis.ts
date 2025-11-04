/**
 * Redis Configuration and Utilities
 * Supports multiple Redis providers: Local, Upstash, Redis Cloud
 */

import { Redis } from '@upstash/redis';

// Conditional import for Redis client to avoid server-side issues
let createClient: any;
if (typeof window === 'undefined') {
  try {
    createClient = require('redis').createClient;
  } catch (error) {
    console.warn('Redis client not available:', error);
  }
}

// Redis configuration interface
interface RedisConfig {
  provider: 'local' | 'upstash' | 'cloud';
  url?: string;
  token?: string;
  host?: string;
  port?: number;
  password?: string;
}

class RedisManager {
  private client: any;
  private config: RedisConfig;
  private isConnected = false;

  constructor() {
    this.config = this.getConfig();
    this.initializeClient();
  }

  private getConfig(): RedisConfig {
    // Check if Redis is disabled
    if (process.env.DISABLE_REDIS_CACHE === 'true') {
      console.log('⚠️ Redis caching is disabled via DISABLE_REDIS_CACHE flag');
      return { provider: 'local', host: 'disabled', port: 0 };
    }
    
    // Determine Redis provider based on environment variables
    if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
      return {
        provider: 'upstash',
        url: process.env.UPSTASH_REDIS_REST_URL,
        token: process.env.UPSTASH_REDIS_REST_TOKEN,
      };
    } else if (process.env.REDIS_URL) {
      return {
        provider: 'cloud',
        url: process.env.REDIS_URL,
      };
    } else {
      return {
        provider: 'local',
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379'),
        password: process.env.REDIS_PASSWORD,
      };
    }
  }

  private async initializeClient() {
    // Skip initialization if Redis is disabled
    if (this.config.host === 'disabled') {
      console.log('⚠️ Redis initialization skipped - caching disabled');
      this.isConnected = false;
      return;
    }
    
    try {
      switch (this.config.provider) {
        case 'upstash':
          this.client = new Redis({
            url: this.config.url!,
            token: this.config.token!,
          });
          this.isConnected = true;
          console.log('✅ Connected to Upstash Redis');
          break;

        case 'cloud':
          if (!createClient) {
            throw new Error('Redis client not available');
          }
          this.client = createClient({
            url: this.config.url,
          });
          await this.client.connect();
          this.isConnected = true;
          console.log('✅ Connected to Redis Cloud');
          break;

        case 'local':
          if (!createClient) {
            throw new Error('Redis client not available');
          }
          this.client = createClient({
            socket: {
              host: this.config.host,
              port: this.config.port,
            },
            password: this.config.password,
          });
          await this.client.connect();
          this.isConnected = true;
          console.log('✅ Connected to Local Redis');
          break;
      }
    } catch (error) {
      console.warn('⚠️ Redis connection failed:', error);
      this.isConnected = false;
    }
  }

  // Generic Redis operations
  async get(key: string): Promise<string | null> {
    if (!this.isConnected) return null;
    try {
      return await this.client.get(key);
    } catch (error) {
      console.error('Redis GET error:', error);
      return null;
    }
  }

  async set(key: string, value: string, ttl?: number): Promise<boolean> {
    if (!this.isConnected) return false;
    try {
      if (ttl) {
        await this.client.setex(key, ttl, value);
      } else {
        await this.client.set(key, value);
      }
      return true;
    } catch (error) {
      console.error('Redis SET error:', error);
      return false;
    }
  }

  async del(key: string): Promise<boolean> {
    if (!this.isConnected) return false;
    try {
      await this.client.del(key);
      return true;
    } catch (error) {
      console.error('Redis DEL error:', error);
      return false;
    }
  }

  async exists(key: string): Promise<boolean> {
    if (!this.isConnected) return false;
    try {
      const result = await this.client.exists(key);
      return result > 0;
    } catch (error) {
      console.error('Redis EXISTS error:', error);
      return false;
    }
  }

  // JSON operations
  async getJSON<T>(key: string): Promise<T | null> {
    const value = await this.get(key);
    if (!value) return null;
    try {
      return JSON.parse(value);
    } catch (error) {
      console.error('Redis JSON parse error:', error);
      return null;
    }
  }

  async setJSON<T>(key: string, value: T, ttl?: number): Promise<boolean> {
    try {
      const jsonString = JSON.stringify(value);
      return await this.set(key, jsonString, ttl);
    } catch (error) {
      console.error('Redis JSON stringify error:', error);
      return false;
    }
  }

  // Hash operations
  async hget(key: string, field: string): Promise<string | null> {
    if (!this.isConnected) return null;
    try {
      return await this.client.hget(key, field);
    } catch (error) {
      console.error('Redis HGET error:', error);
      return null;
    }
  }

  async hset(key: string, field: string, value: string): Promise<boolean> {
    if (!this.isConnected) return false;
    try {
      await this.client.hset(key, field, value);
      return true;
    } catch (error) {
      console.error('Redis HSET error:', error);
      return false;
    }
  }

  async hgetall(key: string): Promise<Record<string, string> | null> {
    if (!this.isConnected) return null;
    try {
      return await this.client.hgetall(key);
    } catch (error) {
      console.error('Redis HGETALL error:', error);
      return null;
    }
  }

  // List operations
  async lpush(key: string, ...values: string[]): Promise<boolean> {
    if (!this.isConnected) return false;
    try {
      await this.client.lpush(key, ...values);
      return true;
    } catch (error) {
      console.error('Redis LPUSH error:', error);
      return false;
    }
  }

  async lrange(key: string, start: number, stop: number): Promise<string[]> {
    if (!this.isConnected) return [];
    try {
      return await this.client.lrange(key, start, stop);
    } catch (error) {
      console.error('Redis LRANGE error:', error);
      return [];
    }
  }

  // Utility methods
  isReady(): boolean {
    return this.isConnected;
  }

  getProvider(): string {
    return this.config.provider;
  }

  async ping(): Promise<boolean> {
    if (!this.isConnected) return false;
    try {
      const result = await this.client.ping();
      return result === 'PONG';
    } catch (error) {
      console.error('Redis PING error:', error);
      return false;
    }
  }

  async disconnect(): Promise<void> {
    if (this.client && this.config.provider !== 'upstash') {
      await this.client.disconnect();
    }
    this.isConnected = false;
  }
}

// Export singleton instance
export const redis = new RedisManager();

// Export types
export type { RedisConfig };
