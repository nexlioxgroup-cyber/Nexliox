// Test what happens when we try to decode "token" as base64url
try {
  const payload = "token";
  console.log("Trying to decode:", payload);
  const decoded = Buffer.from(payload, 'base64url').toString();
  console.log("Decoded:", decoded);
  
  const parsed = JSON.parse(decoded);
  console.log("Parsed:", parsed);
} catch (error) {
  console.error("Error:", error);
}

// Test with valid base64url
try {
  const payload = "eyJ1c2VySWQiOiJ1c2VyLTEyMyIsInJvbGUiOiJ1c2VyIn0"; // {"userId":"user-123","role":"user"}
  console.log("\nTrying to decode valid base64url:", payload);
  const decoded = Buffer.from(payload, 'base64url').toString();
  console.log("Decoded:", decoded);
  
  const parsed = JSON.parse(decoded);
  console.log("Parsed:", parsed);
} catch (error) {
  console.error("Error:", error);
}