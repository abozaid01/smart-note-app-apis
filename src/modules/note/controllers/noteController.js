const noteService = require("../services/noteService");
const logger = require("../../shared/utils/logger");
const { HTTP_STATUS } = require("../../shared/utils/constants");

/**
 * Note controller with CRUD operations
 */
class NoteController {
  /**
   * Create a new note
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async createNote(req, res) {
    try {
      const { title, content, ownerId } = req.body;
      const result = await noteService.createNote(
        { title, content, ownerId },
        req.user._id.toString()
      );

      res.status(HTTP_STATUS.CREATED).json({
        message: result.message,
        note: result.note,
      });
    } catch (error) {
      logger.error("Create note controller error:", error);

      if (error.message === "Invalid owner ID") {
        return res
          .status(HTTP_STATUS.BAD_REQUEST)
          .json({ error: error.message });
      }

      if (error.message === "Cannot create note for another user") {
        return res.status(HTTP_STATUS.FORBIDDEN).json({ error: error.message });
      }

      res
        .status(HTTP_STATUS.INTERNAL_SERVER_ERROR)
        .json({ error: "Failed to create note" });
    }
  }

  /**
   * Delete a note
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async deleteNote(req, res) {
    try {
      const { id } = req.params;
      const result = await noteService.deleteNote(id, req.user._id.toString());

      res.status(HTTP_STATUS.OK).json({ message: result.message });
    } catch (error) {
      logger.error("Delete note controller error:", error);

      if (error.message === "Note not found") {
        return res.status(HTTP_STATUS.NOT_FOUND).json({ error: error.message });
      }

      if (error.message === "Access denied") {
        return res.status(HTTP_STATUS.FORBIDDEN).json({ error: error.message });
      }

      res
        .status(HTTP_STATUS.INTERNAL_SERVER_ERROR)
        .json({ error: "Failed to delete note" });
    }
  }
}

module.exports = new NoteController();
