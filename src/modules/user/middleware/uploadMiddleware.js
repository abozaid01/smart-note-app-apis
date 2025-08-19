const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { v4: uuidv4 } = require("uuid");
const {
  HTTP_STATUS,
  VALIDATION_RULES,
} = require("../../shared/utils/constants");

/**
 * Ensure uploads directory exists
 */
const ensureUploadsDir = () => {
  const uploadsDir = path.join(__dirname, "../../../../uploads");
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  return uploadsDir;
};

/**
 * Multer storage configuration with unique filename generation
 */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadsDir = ensureUploadsDir();
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    // Generate unique filename to prevent overwrites
    const uniqueId = uuidv4();
    const originalName = path.parse(file.originalname).name;
    const extension = path.extname(file.originalname);
    const filename = `${originalName}_${uniqueId}${extension}`;
    cb(null, filename);
  },
});

/**
 * File filter for profile pictures
 */
const fileFilter = (req, file, cb) => {
  if (VALIDATION_RULES.ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new Error(
        "Invalid file type. Only JPEG, PNG, GIF, and WebP are allowed."
      ),
      false
    );
  }
};

/**
 * Multer configuration
 */
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: VALIDATION_RULES.MAX_FILE_SIZE,
  },
});

/**
 * Error handling middleware for multer
 */
const handleUploadError = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      return res
        .status(HTTP_STATUS.BAD_REQUEST)
        .json({ error: "File too large. Maximum size is 5MB." });
    }
    return res.status(HTTP_STATUS.BAD_REQUEST).json({ error: error.message });
  }

  if (error.message.includes("Invalid file type")) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({ error: error.message });
  }

  next(error);
};

module.exports = { upload, handleUploadError };
