import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

// Load environment variables from the .env file in the backend root
dotenv.config({ path: fileURLToPath(new URL("../.env", import.meta.url)) });

// Configure Cloudinary with API credentials from environment variables
cloudinary.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.API_KEY,
    api_secret: process.env.API_SECRET
});

// Export the configured Cloudinary instance to be used for uploading images and resumes
export default cloudinary;
