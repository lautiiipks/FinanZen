import 'dotenv/config';
import app from './src/app.js';
import { assertAuthEnvConfigured } from './src/middlewares/auth.middleware.js';

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    assertAuthEnvConfigured();
    app.listen(PORT, () => {
      console.log(`FinanZen API running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Error starting server:', error);
    process.exit(1);
  }
};

await startServer();
