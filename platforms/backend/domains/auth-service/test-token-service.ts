import { TokenServiceImpl } from "./src/infrastructure/services/TokenServiceImpl";

async function test() {
  const tokenService = new TokenServiceImpl();
  
  // Test with invalid token
  const invalidToken = "invalid.token.string";
  console.log("Testing invalid token:", invalidToken);
  
  const accessPayload = await tokenService.verifyAccessToken(invalidToken);
  console.log("Access payload:", accessPayload);
  
  const refreshPayload = await tokenService.verifyRefreshToken(invalidToken);
  console.log("Refresh payload:", refreshPayload);
}

test().catch(console.error);