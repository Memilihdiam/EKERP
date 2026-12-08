const multer = require("multer");
const path = require("path");
const STORAGE_CONFIG = require("../config/storage.config");

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const fileConfig = STORAGE_CONFIG.allowedFiles.image;
    const extensionAllowed = fileConfig.extensions.includes(extension);

    const mimeAllowed = fileConfig.mimeTypes.includes(file.mimetype);

    if (!extensionAllowed || !mimeAllowed) {
        return cb(new Error(`File type ${file.mimetype} is not allowed`), false);
    }

    cb(null, true);
};

const upload = multer({
    storage,
    limits: {fileSize: 5 * 1024 * 1024},
    fileFilter,
});

module.exports = upload;