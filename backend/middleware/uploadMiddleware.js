
const multer = require("multer");
const cloudinary = require("../config/cloudinary");

const storage = multer.memoryStorage();

const upload = multer({
  storage,

  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
  },

  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/jpg",
      "image/webp",
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPG, PNG and WEBP images are allowed."));
    }
  },
});

// Upload image to Cloudinary
const uploadMiddleware = {
  single: (fieldName) => {
    const multerSingle = upload.single(fieldName);

    return (req, res, next) => {
      multerSingle(req, res, async (error) => {
        try {
          if (error) {
            return res.status(400).json({
              success: false,
              message: error.message,
            });
          }

          if (!req.file) {
            return next();
          }

          const result = await new Promise((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
              {
                folder: "edupro/course-thumbnails",
                resource_type: "image",
              },
              (uploadError, uploadResult) => {
                if (uploadError) {
                  reject(uploadError);
                } else {
                  resolve(uploadResult);
                }
              }
            );

            stream.end(req.file.buffer);
          });

          // Store Cloudinary URL in req.file.path
          req.file.path = result.secure_url;

          next();

        } catch (uploadError) {
          return res.status(500).json({
            success: false,
            message: "Image upload failed.",
            error: uploadError.message,
          });
        }
      });
    };
  },
};

module.exports = uploadMiddleware;
