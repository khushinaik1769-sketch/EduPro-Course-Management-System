
const cloudinary = require("../config/cloudinary");

const uploadImage = async (fileBuffer, folder = "edupro") => {
  try {
    if (!fileBuffer) {
      throw new Error("Image file is required.");
    }

    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: "image",
        },
        (error, uploadResult) => {
          if (error) {
            reject(error);
          } else {
            resolve(uploadResult);
          }
        }
      );

      stream.end(fileBuffer);
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
    };

  } catch (error) {
    throw new Error(`Cloudinary upload failed: ${error.message}`);
  }
};

const deleteImage = async (publicId) => {
  try {
    if (!publicId) {
      throw new Error("Image public ID is required.");
    }

    return await cloudinary.uploader.destroy(publicId);

  } catch (error) {
    throw new Error(`Cloudinary delete failed: ${error.message}`);
  }
};

module.exports = {
  uploadImage,
  deleteImage,
};
