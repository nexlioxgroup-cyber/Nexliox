import { TokenServiceImpl } from "../../src/infrastructure/services/TokenServiceImpl";
import { readFileSync } from "fs";
import { resolve } from "path";

async function test() {
  // Read the test keys
  const privateKey = readFileSync(resolve(__dirname, "../private-key.pem"), "utf8");
  const publicKey = readFileSync(resolve(__dirname, "../public-key.pem"), "utf8");
  
  const tokenService = new TokenServiceImpl();
  await tokenService.setJwtKeys(privateKey, publicKey);
  
  const userId = "user-123";
  const role = "user";
  const token = await tokenService.generateAccessToken(userId, role);
  console.log("Token generated:", token);
  
  const payload = await tokenService.verifyAccessToken(token);
  console.log("Payload verified:", payload);
}

test().then(() => console.log("Test completed")).catch(console.error);