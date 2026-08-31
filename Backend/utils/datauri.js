import DataUriParser from "datauri/parser.js"; 
import path from "path";

// Utility function to convert a file buffer into a base64 Data URI
const getDataUri = (file) => {
    const parser = new DataUriParser();
    // Get the file extension (e.g., .png, .pdf) from the original file name
    const extName = path.extname(file.originalname).toString();
    // Format and return the base64 string which can be sent directly to Cloudinary
    return parser.format(extName, file.buffer);
};

export default getDataUri;
