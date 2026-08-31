import { v2 as cloudinary } from "cloudinary";
import https from "https";
import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.resolve(process.cwd(), "Backend/.env") });

cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.API_KEY,
  api_secret: process.env.API_SECRET,
});

const url = "https://res.cloudinary.com/dkloubr89/raw/upload/v17182966493/Kripa_Resume.pdf";
const parts = new URL(url).pathname.split("/");
const uploadIdx = parts.indexOf("upload");
const publicId = parts.slice(uploadIdx + 2).join("/"); // "Kripa_Resume.pdf"
console.log("Public ID parsed:", publicId);

const httpsGet = (url) => {
    return new Promise((resolve, reject) => {
        https.get(url, (res) => {
            console.log(`GET ${url.slice(0, 80)}... Status:`, res.statusCode);
            resolve(res.statusCode);
        }).on("error", reject);
    });
};

async function test() {
  try {
    // Test 1: Fetch resource details via API
    console.log("Fetching resource details...");
    const resInfo = await cloudinary.api.resource(publicId, { resource_type: "raw" });
    console.log("Resource Info:", resInfo);
  } catch (err) {
    console.error("Test 1 error (fetch resource details):", err.message);
  }

  try {
    // Test 2: generate private_download_url
    console.log("\nGenerating private download URL...");
    const apiUrl = cloudinary.utils.private_download_url(publicId, "pdf", {
        resource_type: "raw",
        type: "upload",
        expires_at: Math.floor(Date.now() / 1000) + 3600,
    });
    console.log("Private Download URL:", apiUrl);
    await httpsGet(apiUrl);
  } catch (err) {
    console.error("Test 2 error (private download):", err.message);
  }
}

test();
