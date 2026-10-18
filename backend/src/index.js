const app = require('./app');
const connectDB = require('./config/database');
const env = require('./config/env');

const startServer = async () => {
  try {
    // Connect to database
    await connectDB();

    // Start server
    app.listen(env.PORT, () => {
      console.log(`Server running on port ${env.PORT}`);
      console.log(`Environment: ${env.NODE_ENV}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
