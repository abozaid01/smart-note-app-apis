/**
 * User module exports
 */
module.exports = {
  routes: require("./routes/userRoutes"),
  models: {
    User: require("./models/User"),
    RevokedToken: require("./models/RevokedToken"),
  },
  services: {
    authService: require("./services/authService"),
    emailService: require("./services/emailService"),
  },
  middleware: {
    authenticateToken: require("./middleware/userAuth").authenticateToken,
    validateUser: require("./middleware/userValidation").validateUser,
  },
};
