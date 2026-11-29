import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { randomUUID } from "crypto";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Upload folder: server/uploads/profile-photos
const uploadDirectory = path.resolve(
  __dirname,
  "../../uploads/profile-photos"
);

// Automatically create folder if it does not exist
fs.mkdirSync(uploadDirectory, { recursive: true });

const allowedMimeTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDirectory);
  },

  filename: (_req, file, cb) => {
    const extensionMap = {
      "image/jpeg": ".jpg",
      "image/png": ".png",
      "image/webp": ".webp",
    };

    const extension = extensionMap[file.mimetype];

    cb(null, `${randomUUID()}${extension}`);
  },
});

const fileFilter = (_req, file, cb) => {
  if (!allowedMimeTypes.includes(file.mimetype)) {
    const error = new Error(
      "Only JPG, PNG and WebP images are allowed."
    );

    error.status = 400;
    return cb(error);
  }

  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 2 * 1024 * 1024,
    files: 1,
  },
});

export function uploadProfilePhoto(req, res, next) {
  upload.single("profilePhoto")(req, res, (error) => {
    if (error) {
      if (error instanceof multer.MulterError) {
        return res.status(400).json({
          success: false,
          message:
            error.code === "LIMIT_FILE_SIZE"
              ? "Profile photo must not exceed 2 MB."
              : "Unable to upload profile photo.",
        });
      }

      return res.status(error.status || 400).json({
        success: false,
        message: error.message || "Invalid image file.",
      });
    }

    next();
  });
}

export async function removeProfilePhotoFile(photoPath) {
  if (
    !photoPath ||
    !photoPath.startsWith("/uploads/profile-photos/")
  ) {
    return;
  }

  const filename = path.basename(photoPath);
  const filePath = path.join(uploadDirectory, filename);

  try {
    await fs.promises.unlink(filePath);
  } catch (error) {
    if (error.code !== "ENOENT") {
      console.error("Profile photo cleanup failed:", error);
    }
  }
}