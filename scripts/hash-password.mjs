// Generate a salted scrypt password hash for CMS_ADMIN_PASSWORD.
// Usage:
//   npm run cms:hash-password -- "your-strong-password"
//   echo "your-strong-password" | npm run cms:hash-password
import { randomBytes, scryptSync } from "node:crypto";
import { readFileSync } from "node:fs";

function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt}$${derived.toString("hex")}`;
}

let password = process.argv[2] ?? "";
if (!password && !process.stdin.isTTY) {
  password = readFileSync(0, "utf8").replace(/\r?\n$/, "");
}

if (!password || password.length < 12) {
  console.error("Error: please supply a password of at least 12 characters.");
  console.error('Usage: npm run cms:hash-password -- "a-strong-unique-passphrase"');
  process.exit(1);
}

console.log(hashPassword(password));
console.log("");
console.log("Also generate a fresh CMS_SESSION_SECRET with:");
console.log(randomBytes(32).toString("hex"));
