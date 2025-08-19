require("dotenv").config();
const express = require("express");
const { ApolloServer } = require("apollo-server-express");

// Shared modules
const securityMiddleware = require("./modules/shared/middleware/security");
const errorHandler = require("./modules/shared/middleware/errorHandler");
const logger = require("./modules/shared/utils/logger");

// Module imports
const userModule = require("./modules/user");
const noteModule = require("./modules/note");

const app = express();

/**
 * Apply security middleware
 */
securityMiddleware(app);

/**
 * Module routes
 */
app.use("/api/users", userModule.routes);
app.use("/api/notes", noteModule.routes);

/**
 * GraphQL Server setup
 */
const setupGraphQL = async () => {
  const server = new ApolloServer({
    typeDefs: noteModule.graphql.typeDefs,
    resolvers: noteModule.graphql.resolvers,
    context: ({ req }) => ({ req }),
  });

  await server.start();

  const helmet = require("helmet");
  app.use("/graphql", helmet({ contentSecurityPolicy: false }));

  server.applyMiddleware({ app, path: "/graphql" });
  logger.info("GraphQL server ready at /graphql");

  /**
   * Handle 404 routes
   */
  app.use("*", (req, res) => {
    res.status(404).json({ error: "This router does not exist" });
  });
};

setupGraphQL();

/**
 * Global error handling middleware
 */
app.use(errorHandler);

module.exports = app;
