// src/lib/db.ts
import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) throw new Error("MONGODB_URI not defined");

// eslint-disable-next-line prefer-const
let cached = {
  conn: null as typeof mongoose | null,
  promise: null as Promise<typeof mongoose> | null,
};

declare global {
  var mongoCache: typeof cached;
}

if (global.mongoCache === undefined) {
  global.mongoCache = cached;
}

const mongoCache = global.mongoCache;

export async function connectDB() {
  if (mongoCache.conn) return mongoCache.conn;
  if (!mongoCache.promise) {
    mongoCache.promise = mongoose.connect(MONGODB_URI!).then((mongoose) => {
      console.log("✅ MongoDB connected");
      return mongoose;
    });
  }
  mongoCache.conn = await mongoCache.promise;
  return mongoCache.conn;
}
