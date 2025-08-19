const app = require("./src/app");
const connectDB = require("./src/modules/shared/config/database");
const logger = require("./src/modules/shared/utils/logger");

const PORT = process.env.PORT || 3000;

/**
 * Start the server and connect to database
 */
const startServer = async () => {
  try {
    await connectDB();
    logger.info("Database connected successfully");

    app.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`);
    });
  } catch (error) {
    logger.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();
