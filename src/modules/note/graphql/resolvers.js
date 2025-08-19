const noteService = require("../services/noteService");
const { authenticateToken } = require("../../user/middleware/userAuth");
const logger = require("../../shared/utils/logger");

/**
 * GraphQL resolvers for notes
 */
const resolvers = {
  Query: {
    /**
     * Get notes with filters and pagination
     * @param {Object} parent - Parent resolver
     * @param {Object} args - Query arguments
     * @param {Object} context - GraphQL context
     * @returns {Promise<Object>} Notes with pagination
     */
    notes: async (parent, args, context) => {
      try {
        // Extract filters and pagination from args
        const filters = {
          userId: args.userId,
          title: args.title,
          createdAfter: args.createdAfter,
          createdBefore: args.createdBefore,
          search: args.search,
        };

        const pagination = {
          page: args.page,
          limit: args.limit,
        };

        // Remove undefined values
        Object.keys(filters).forEach((key) => {
          if (filters[key] === undefined) {
            delete filters[key];
          }
        });

        const result = await noteService.getNotes(filters, pagination);

        return {
          notes: result.notes,
          pagination: result.pagination,
        };
      } catch (error) {
        logger.error("GraphQL notes resolver error:", error);
        throw new Error("Failed to fetch notes");
      }
    },
  },
};

module.exports = resolvers;
