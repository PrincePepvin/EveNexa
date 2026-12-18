import 'dotenv/config';
import app from './app.js';
import connectDB from './config/db.js';
import { getJwtConfig } from './utils/jwt.js';

const port = process.env.PORT || 4000;

const startServer = async () => {
  try {
    getJwtConfig();
    await connectDB();

    app.listen(port, () => {
      console.log(`EveNexa API listening on port ${port}`);
    });
  } catch (error) {
    console.error('Server startup failed. Check MongoDB and authentication configuration.', error.message);
    process.exitCode = 1;
  }
};

startServer();
