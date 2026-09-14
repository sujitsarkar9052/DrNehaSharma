import assert from "node:assert/strict";
import path from "node:path";
import { pathToFileURL } from "node:url";

async function runTests() {
  console.log("Testing contact action validation...");

  const targetFile = path.resolve(process.cwd(), "lib/portfolio/contact-actions.ts");
  const { sendContactEnquiry } = await import(pathToFileURL(targetFile).href);

  // 1. Missing name
  const res1 = await sendContactEnquiry({
    name: "",
    email: "test@example.com",
    purpose: "Speaking invitation",
    message: "Hello",
  });
  assert.equal(res1.ok, false);
  assert.equal(res1.error, "Please enter your full name.");
  console.log("✓ Empty name caught");

  // 2. Invalid email
  const res2 = await sendContactEnquiry({
    name: "John Doe",
    email: "not-an-email",
    purpose: "Speaking invitation",
    message: "Hello",
  });
  assert.equal(res2.ok, false);
  assert.equal(res2.error, "Please enter a valid email address.");
  console.log("✓ Invalid email caught");

  // 3. Missing message
  const res3 = await sendContactEnquiry({
    name: "John Doe",
    email: "john@example.com",
    purpose: "Speaking invitation",
    message: "",
  });
  assert.equal(res3.ok, false);
  assert.equal(res3.error, "Please enter your message.");
  console.log("✓ Empty message caught");

  // 4. Missing API key behavior
  delete process.env.RESEND_API_KEY;
  const res4 = await sendContactEnquiry({
    name: "John Doe",
    email: "john@example.com",
    purpose: "Speaking invitation",
    message: "We would love to invite Dr. Neha Sharma to speak.",
  });
  assert.equal(res4.ok, false);
  assert.ok(res4.error.includes("nvsharma@rediffmail.com"));
  console.log("✓ Missing API key handled gracefully with owner email direct fallback");

  console.log("All contact action tests passed!");
}

runTests().catch((e) => {
  console.error("Test failed:", e);
  process.exit(1);
});
