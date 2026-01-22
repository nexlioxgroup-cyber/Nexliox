import { UserSettingsServiceClient } from "../../src/infrastructure/services/UserSettingsServiceClient";

describe("UserSettingsServiceClient", () => {
  let client: UserSettingsServiceClient;
  const mockConfig = {
    NEXLIOX_USER_SETTINGS_SERVICE_URL: "http://localhost:8080",
    NEXLIOX_USER_SETTINGS_SERVICE_API_KEY: "test-key",
  } as any;

  beforeEach(() => {
    client = new UserSettingsServiceClient(mockConfig);
  });

  it("getDiscoveryRadius returns null by default (no service)", async () => {
    const r = await client.getDiscoveryRadius("user-1");
    expect(r).toBeNull();
  });

  it("isInvisible returns false by default (no service)", async () => {
    const v = await client.isInvisible("user-1");
    expect(v).toBe(false);
  });
});
