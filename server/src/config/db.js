import mongoose from 'mongoose';
import { MongoClient } from 'mongodb';
import { env } from './env.js';

let isMongoConnected = false;
let nativeClient = null;

export async function connectDatabase() {
  if (!env.mongoUri) {
    console.log('[DB] MONGO_URI not set. Running in built-in local data store mode.');
    return { connected: false, mode: 'local-fallback' };
  }

  try {
    await mongoose.connect(env.mongoUri, {
      dbName: env.mongoDbName,
      serverSelectionTimeoutMS: 5000,
    });
    nativeClient = new MongoClient(env.mongoUri);
    await nativeClient.connect();
    isMongoConnected = true;
    console.log(`[DB] Connected to MongoDB (${env.mongoDbName})`);
    return { connected: true, mode: 'mongodb' };
  } catch (err) {
    console.warn(`[DB] MongoDB connection failed (${err.message}). Falling back to local store.`);
    isMongoConnected = false;
    return { connected: false, mode: 'local-fallback', error: err.message };
  }
}

export function getDbStatus() {
  return {
    connected: isMongoConnected,
    mode: isMongoConnected ? 'mongodb' : 'local-fallback',
    vectorSearchEnabled: Boolean(isMongoConnected && nativeClient),
  };
}

export function getVectorCollection() {
  if (!isMongoConnected || !nativeClient) return null;
  return nativeClient.db(env.mongoDbName).collection(env.vectorCollection);
}
