/**
 * MongoDB Client for Firestore Enterprise Edition
 * Provides MongoDB compatibility alongside existing Firebase setup
 */

import { MongoClient, Db, Collection } from 'mongodb';

interface MongoConfig {
  uri: string;
  database: string;
  options?: {
    maxPoolSize?: number;
    serverSelectionTimeoutMS?: number;
    socketTimeoutMS?: number;
  };
}

class MongoDBManager {
  private client: MongoClient | null = null;
  private db: Db | null = null;
  private config: MongoConfig;
  private isConnected = false;

  constructor(config: MongoConfig) {
    this.config = config;
  }

  /**
   * Initialize MongoDB connection
   */
  async connect(): Promise<void> {
    if (this.isConnected && this.client) {
      return;
    }

    try {
      console.log('🔌 Connecting to MongoDB/Firestore Enterprise...');
      
      this.client = new MongoClient(this.config.uri, {
        maxPoolSize: this.config.options?.maxPoolSize || 10,
        serverSelectionTimeoutMS: this.config.options?.serverSelectionTimeoutMS || 5000,
        socketTimeoutMS: this.config.options?.socketTimeoutMS || 45000,
        ...this.config.options,
      });

      await this.client.connect();
      this.db = this.client.db(this.config.database);
      this.isConnected = true;
      
      console.log('✅ MongoDB/Firestore Enterprise connected successfully');
    } catch (error) {
      console.error('❌ MongoDB connection failed:', error);
      throw error;
    }
  }

  /**
   * Get database instance
   */
  getDatabase(): Db {
    if (!this.db) {
      throw new Error('MongoDB not connected. Call connect() first.');
    }
    return this.db;
  }

  /**
   * Get collection
   */
  getCollection<T = any>(name: string): Collection<T> {
    return this.getDatabase().collection<T>(name);
  }

  /**
   * Health check
   */
  async healthCheck(): Promise<{
    connected: boolean;
    database: string;
    collections?: string[];
    error?: string;
  }> {
    try {
      if (!this.isConnected || !this.db) {
        await this.connect();
      }

      // Test connection with a simple ping
      await this.db!.admin().ping();
      
      // List collections
      const collections = await this.db!.listCollections().toArray();
      const collectionNames = collections.map(col => col.name);

      return {
        connected: true,
        database: this.config.database,
        collections: collectionNames,
      };
    } catch (error: any) {
      return {
        connected: false,
        database: this.config.database,
        error: error.message,
      };
    }
  }

  /**
   * Close connection
   */
  async disconnect(): Promise<void> {
    if (this.client) {
      await this.client.close();
      this.client = null;
      this.db = null;
      this.isConnected = false;
      console.log('🔌 MongoDB connection closed');
    }
  }

  /**
   * Check if connected
   */
  isConnectedToMongo(): boolean {
    return this.isConnected;
  }
}

// Create MongoDB manager instance
let mongoManager: MongoDBManager | null = null;

export function getMongoManager(): MongoDBManager {
  if (!mongoManager) {
    const uri = process.env.MONGODB_URI;
    const database = process.env.MONGODB_DATABASE || 'sentiheal-main';

    if (!uri) {
      throw new Error('MONGODB_URI environment variable is required');
    }

    mongoManager = new MongoDBManager({
      uri,
      database,
      options: {
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
      },
    });
  }

  return mongoManager;
}

// Utility functions for common operations
export class SentihealMongoDB {
  private mongo: MongoDBManager;

  constructor() {
    this.mongo = getMongoManager();
  }

  /**
   * Initialize connection
   */
  async init(): Promise<void> {
    await this.mongo.connect();
  }

  /**
   * User preferences collection
   */
  async getUserPreferences(userId: string) {
    const collection = this.mongo.getCollection('user_preferences');
    return await collection.findOne({ userId });
  }

  async saveUserPreferences(userId: string, preferences: any) {
    const collection = this.mongo.getCollection('user_preferences');
    return await collection.replaceOne(
      { userId },
      { userId, ...preferences, updatedAt: new Date() },
      { upsert: true }
    );
  }

  /**
   * Mood entries collection
   */
  async getMoodEntries(userId: string, limit = 50) {
    const collection = this.mongo.getCollection('mood_entries');
    return await collection
      .find({ userId })
      .sort({ timestamp: -1 })
      .limit(limit)
      .toArray();
  }

  async saveMoodEntry(userId: string, moodData: any) {
    const collection = this.mongo.getCollection('mood_entries');
    return await collection.insertOne({
      userId,
      ...moodData,
      timestamp: new Date(),
    });
  }

  /**
   * Chat history collection
   */
  async getChatHistory(userId: string, limit = 50) {
    const collection = this.mongo.getCollection('chat_history');
    return await collection
      .find({ userId })
      .sort({ timestamp: -1 })
      .limit(limit)
      .toArray();
  }

  async saveChatMessage(userId: string, message: any) {
    const collection = this.mongo.getCollection('chat_history');
    return await collection.insertOne({
      userId,
      ...message,
      timestamp: new Date(),
    });
  }

  /**
   * Daily plans collection
   */
  async getDailyPlan(userId: string, date?: string) {
    const collection = this.mongo.getCollection('daily_plans');
    const query: any = { userId };
    
    if (date) {
      query.date = date;
    }
    
    return await collection.findOne(query, { sort: { createdAt: -1 } });
  }

  async saveDailyPlan(userId: string, plan: any, date?: string) {
    const collection = this.mongo.getCollection('daily_plans');
    return await collection.replaceOne(
      { userId, date: date || new Date().toISOString().split('T')[0] },
      {
        userId,
        date: date || new Date().toISOString().split('T')[0],
        plan,
        createdAt: new Date(),
      },
      { upsert: true }
    );
  }

  /**
   * Health check
   */
  async healthCheck() {
    return await this.mongo.healthCheck();
  }

  /**
   * Close connection
   */
  async close() {
    await this.mongo.disconnect();
  }
}

export default SentihealMongoDB;
