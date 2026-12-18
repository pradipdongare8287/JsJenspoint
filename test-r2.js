
require("dotenv").config();

const {
    S3Client,
    ListObjectsV2Command
} = require("@aws-sdk/client-s3");

const r2 = new S3Client({
    region: "auto",
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID,
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY
    }
});

async function testR2() {
    try {
        const result = await r2.send(
            new ListObjectsV2Command({
                Bucket: process.env.R2_BUCKET_NAME
            })
        );

        console.log("R2 Connection Successful!");
        console.log("Bucket:", process.env.R2_BUCKET_NAME);
        console.log("Existing Images:", result.Contents?.length || 0);

    } catch (error) {
        console.log("R2 Connection Failed!");
        console.log(error.message);
    }
}

testR2();
