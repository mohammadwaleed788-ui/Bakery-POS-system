import dns from 'dns';
import mongoose from 'mongoose';

const cached = global.mongooseCache || (global.mongooseCache = { conn: null, promise: null });

function useFallbackDns() {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
}

async function connect(uri) {
  if (uri.startsWith('mongodb+srv://')) {
    const servers = dns.getServers();
    const onlyLoopback =
      servers.length === 0 || servers.every((s) => s === '127.0.0.1' || s === '::1');
    if (onlyLoopback) useFallbackDns();
  }

  try {
    await mongoose.connect(uri, { bufferCommands: false });
  } catch (error) {
    if (
      uri.startsWith('mongodb+srv://') &&
      (error.code === 'ECONNREFUSED' || error.message?.includes('querySrv'))
    ) {
      useFallbackDns();
      await mongoose.connect(uri, { bufferCommands: false });
    } else {
      throw error;
    }
  }

  console.log(`MongoDB connected: ${mongoose.connection.host}`);
  return mongoose.connection;
}

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not defined in environment variables.');
  }

  if (cached.conn && mongoose.connection.readyState === 1) return cached.conn;

  if (!cached.promise) {
    cached.promise = connect(uri).catch((err) => {
      cached.promise = null; 
      throw err;
    });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}