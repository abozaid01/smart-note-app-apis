const express = require("express");
const noteController = require("../controllers/noteController");
const { authenticateToken } = require("../../user/middleware/userAuth");
const { validateNote } = require("../middleware/noteValidation");

const router = express.Router();

/**
 * @route POST /api/notes
 * @desc Create a new note
 * @access Private
 */
router.post(
  "/",
  authenticateToken,
  validateNote("createNote"),
  noteController.createNote
);

/**
 * @route DELETE /api/notes/:id
 * @desc Delete a note
 * @access Private
 */
router.delete(
  "/:id",
  authenticateToken,
  validateNote("noteId", "params"),
  noteController.deleteNote
);

module.exports = router;
