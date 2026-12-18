
require("dotenv").config();

const fs = require("fs");
const path = require("path");

const {
    S3Client,
    PutObjectCommand
} = require("@aws-sdk/client-s3");

const r2 = new S3Client({
    region: "auto",
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID,
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY
    }
});

const sourceFolder = path.join(
    __dirname,
    "public",
    "images",
    "ecommerce"
);

let uploaded = 0;
let failed = 0;

async function uploadFolder(folder) {
    const items = fs.readdirSync(folder, {
        withFileTypes: true
    });

    for (const item of items) {
        const fullPath = path.join(folder, item.name);

        if (item.isDirectory()) {
            await uploadFolder(fullPath);
            continue;
        }

        const relativePath = path.relative(
            path.join(__dirname, "public", "images"),
            fullPath
        ).split(path.sep).join("/");

        const contentType =
            item.name.toLowerCase().endsWith(".png") ? "image/png" :
            item.name.toLowerCase().endsWith(".webp") ? "image/webp" :
            item.name.toLowerCase().endsWith(".gif") ? "image/gif" :
            item.name.toLowerCase().endsWith(".svg") ? "image/svg+xml" :
            item.name.toLowerCase().endsWith(".jpg") ||
            item.name.toLowerCase().endsWith(".jpeg") ? "image/jpeg" :
            "application/octet-stream";

        try {
            await r2.send(new PutObjectCommand({
                Bucket: process.env.R2_BUCKET_NAME,
                Key: relativePath,
                Body: fs.createReadStream(fullPath),
                ContentType: contentType
            }));

            uploaded++;
            console.log(`Uploaded: ${relativePath}`);

        } catch (error) {
            failed++;
            console.log(`Failed: ${relativePath}`, error.message);
        }
    }
}

async function startUpload() {
    try {
        if (!fs.existsSync(sourceFolder)) {
            throw new Error("Ecommerce folder not found!");
        }

        console.log("Starting Ecommerce Folder Upload...");

        await uploadFolder(sourceFolder);

        console.log("\n========== UPLOAD COMPLETE ==========");
        console.log("Successful:", uploaded);
        console.log("Failed:", failed);

    } catch (error) {
        console.log("Error:", error.message);
    }
}

startUpload();
