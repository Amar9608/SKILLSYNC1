const fs = require("fs");
const {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} = require("@aws-sdk/client-s3");

const requiredR2Settings = [
  "R2_ACCOUNT_ID",
  "R2_ACCESS_KEY_ID",
  "R2_SECRET_ACCESS_KEY",
  "R2_BUCKET_NAME",
];
const r2Settings = Object.fromEntries(
  requiredR2Settings.map((key) => [key, process.env[key]?.trim()])
);
const configuredR2Settings = Object.values(r2Settings).filter(Boolean).length;

if (configuredR2Settings > 0 && configuredR2Settings < requiredR2Settings.length) {
  const missingSettings = requiredR2Settings.filter((key) => !r2Settings[key]);
  throw new Error(`R2 configuration is incomplete. Set: ${missingSettings.join(", ")}.`);
}

const isR2Enabled = configuredR2Settings === requiredR2Settings.length;
const r2Client = isR2Enabled
  ? new S3Client({
      region: "auto",
      endpoint: `https://${r2Settings.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: r2Settings.R2_ACCESS_KEY_ID,
        secretAccessKey: r2Settings.R2_SECRET_ACCESS_KEY,
      },
    })
  : null;

const validateUploadFileName = (fileName) => {
  if (
    typeof fileName !== "string" ||
    !/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,119}$/.test(fileName) ||
    fileName.includes("..")
  ) {
    throw new Error("The stored file name is invalid.");
  }
  return fileName;
};

const publicAvatarObjectKey = (fileName) => `public/avatars/${validateUploadFileName(fileName)}`;

const privateContributionObjectKey = (storedFileName) => {
  const normalized = String(storedFileName || "").replace(/\\/g, "/");
  const prefix = "private/contributions/";
  const fileName = normalized.startsWith(prefix) ? normalized.slice(prefix.length) : normalized;
  return `${prefix}${validateUploadFileName(fileName)}`;
};

const localStoredFileName = (storedFileName) => {
  const normalized = String(storedFileName || "").replace(/\\/g, "/");
  const fileName = normalized.split("/").pop();
  return validateUploadFileName(fileName);
};

const assertR2ConfiguredForProduction = () => {
  if (!isR2Enabled) {
    throw new Error(`R2 is required in production. Configure ${requiredR2Settings.join(", ")}.`);
  }
};

const uploadFileToR2 = async (localPath, objectKey, contentType) => {
  if (!r2Client) throw new Error("R2 is not configured.");
  const fileStats = await fs.promises.stat(localPath);
  await r2Client.send(
    new PutObjectCommand({
      Bucket: r2Settings.R2_BUCKET_NAME,
      Key: objectKey,
      Body: fs.createReadStream(localPath),
      ContentLength: fileStats.size,
      ContentType: contentType,
    })
  );
};

const removeLocalFile = async (localPath) => {
  try {
    await fs.promises.unlink(localPath);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
};

const getFileFromR2 = async (objectKey) => {
  if (!r2Client) throw new Error("R2 is not configured.");
  return r2Client.send(
    new GetObjectCommand({
      Bucket: r2Settings.R2_BUCKET_NAME,
      Key: objectKey,
    })
  );
};

const deleteFileFromR2 = async (objectKey) => {
  if (!r2Client) throw new Error("R2 is not configured.");
  await r2Client.send(
    new DeleteObjectCommand({
      Bucket: r2Settings.R2_BUCKET_NAME,
      Key: objectKey,
    })
  );
};

const isMissingR2Object = (error) =>
  error.name === "NoSuchKey" || error.$metadata?.httpStatusCode === 404;

module.exports = {
  assertR2ConfiguredForProduction,
  deleteFileFromR2,
  getFileFromR2,
  isMissingR2Object,
  isR2Enabled,
  localStoredFileName,
  privateContributionObjectKey,
  publicAvatarObjectKey,
  removeLocalFile,
  uploadFileToR2,
};
