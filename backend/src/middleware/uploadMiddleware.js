const path = require("path");
const multer = require("multer");

const allowedExtensions = /jpeg|jpg|png|pdf|webp/;

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const fileFilter = (req, file, cb) => {
  const extname = allowedExtensions.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedExtensions.test(file.mimetype.toLowerCase());
  if (extname || mimetype) return cb(null, true);
  cb(new Error("Only images and PDF files are allowed"));
};

const upload = multer({ storage, fileFilter });

module.exports = upload;
