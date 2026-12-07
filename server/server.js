import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';

const PORT = process.env.PORT || 5000;

if (!process.env.ADMIN_EMAIL) {
  console.warn(
    'Warning: ADMIN_EMAIL is not set. Any authenticated Clerk user will be treated as admin until ADMIN_EMAIL is configured.'
  );
}

async function startServer() {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Aroma Bakes server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();
