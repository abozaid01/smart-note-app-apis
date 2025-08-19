const Note = require("../models/Note");
const User = require("../../user/models/User");
const logger = require("../../shared/utils/logger");
const { PAGINATION } = require("../../shared/utils/constants");

/**
 * Note service with business logic
 */
class NoteService {
  /**
   * Create a new note
   * @param {Object} noteData - Note data
   * @param {string} authenticatedUserId - ID of authenticated user
   * @returns {Promise<Object>} Created note
   */
  async createNote(noteData, authenticatedUserId) {
    try {
      const { title, content, ownerId } = noteData;

      // Verify that the ownerId matches an existing user
      const owner = await User.findById(ownerId);
      if (!owner) {
        throw new Error("Invalid owner ID");
      }

      // Verify that the authenticated user matches the owner
      if (authenticatedUserId !== ownerId) {
        throw new Error("Cannot create note for another user");
      }

      const note = new Note({ title, content, ownerId });
      await note.save();

      // Populate owner information
      await note.populate("ownerId", "email profilePicture");

      return {
        success: true,
        message: "Note created successfully",
        note,
      };
    } catch (error) {
      logger.error("Create note service error:", error);
      throw error;
    }
  }

  /**
   * Delete a note
   * @param {string} noteId - Note ID
   * @param {string} authenticatedUserId - ID of authenticated user
   * @returns {Promise<Object>} Deletion result
   */
  async deleteNote(noteId, authenticatedUserId) {
    try {
      const note = await Note.findById(noteId);

      if (!note) {
        throw new Error("Note not found");
      }

      // Check if the note belongs to the authenticated user
      if (note.ownerId.toString() !== authenticatedUserId) {
        throw new Error("Access denied");
      }

      await Note.findByIdAndDelete(noteId);

      return {
        success: true,
        message: "Note deleted successfully",
      };
    } catch (error) {
      logger.error("Delete note service error:", error);
      throw error;
    }
  }

  /**
   * Get notes with filters and pagination
   * @param {Object} filters - Filter criteria
   * @param {Object} pagination - Pagination options
   * @returns {Promise<Object>} Notes with pagination info
   */
  async getNotes(filters = {}, pagination = {}) {
    try {
      const { userId, title, createdAfter, createdBefore, search } = filters;

      const {
        page = PAGINATION.DEFAULT_PAGE,
        limit = PAGINATION.DEFAULT_LIMIT,
      } = pagination;

      // Build query
      const query = {};

      if (userId) {
        query.ownerId = userId;
      }

      if (title) {
        query.title = { $regex: title, $options: "i" };
      }

      if (createdAfter || createdBefore) {
        query.createdAt = {};
        if (createdAfter) {
          query.createdAt.$gte = new Date(createdAfter);
        }
        if (createdBefore) {
          query.createdAt.$lte = new Date(createdBefore);
        }
      }

      if (search) {
        query.$text = { $search: search };
      }

      // Calculate pagination
      const skip = (page - 1) * limit;
      const limitValue = Math.min(limit, PAGINATION.MAX_LIMIT);

      // Execute query with pagination
      const [notes, totalCount] = await Promise.all([
        Note.find(query)
          .populate("ownerId", "email profilePicture")
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limitValue),
        Note.countDocuments(query),
      ]);

      const totalPages = Math.ceil(totalCount / limitValue);

      return {
        success: true,
        notes,
        pagination: {
          currentPage: page,
          totalPages,
          totalCount,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1,
        },
      };
    } catch (error) {
      logger.error("Get notes service error:", error);
      throw error;
    }
  }
}

module.exports = new NoteService();
