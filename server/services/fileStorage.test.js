const test = require("node:test");
const assert = require("node:assert/strict");
const {
  localStoredFileName,
  privateContributionObjectKey,
  publicAvatarObjectKey,
} = require("./fileStorage");

test("builds isolated object keys for public and private uploads", () => {
  assert.equal(publicAvatarObjectKey("avatar-123.webp"), "public/avatars/avatar-123.webp");
  assert.equal(
    privateContributionObjectKey("source-123.js"),
    "private/contributions/source-123.js"
  );
  assert.equal(
    privateContributionObjectKey("private/contributions/source-123.js"),
    "private/contributions/source-123.js"
  );
});

test("normalizes prefixed keys for local disk storage", () => {
  assert.equal(localStoredFileName("private/contributions/source-123.js"), "source-123.js");
});

test("rejects path traversal in stored upload names", () => {
  assert.throws(() => publicAvatarObjectKey("../private/secret.txt"), /file name is invalid/i);
  assert.throws(() => privateContributionObjectKey("..\\secret.txt"), /file name is invalid/i);
});
