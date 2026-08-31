import multer from "multer";

// Configure Multer to store uploaded files in memory as Buffers (instead of saving to disk)
// This is necessary because we process the Buffer into a DataURI and send it directly to Cloudinary
const storage = multer.memoryStorage();

// Middleware to handle a single file upload from the "file" field in the form data
export const singleUpload = multer({storage}).single("file");