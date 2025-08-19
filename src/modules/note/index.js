/**
 * Note module exports
 */
module.exports = {
  routes: require("./routes/noteRoutes"),
  models: {
    Note: require("./models/Note"),
  },
  services: {
    noteService: require("./services/noteService"),
  },
  graphql: require("./graphql"),
};
