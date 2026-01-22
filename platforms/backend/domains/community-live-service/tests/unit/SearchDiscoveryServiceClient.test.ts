import { SearchDiscoveryServiceClient } from "../../src/infrastructure/services/SearchDiscoveryServiceClient";

describe("SearchDiscoveryServiceClient", () => {
  let client: SearchDiscoveryServiceClient;
  const mockConfig = {
    NEXLIOX_SEARCH_DISCOVERY_SERVICE_URL: "http://localhost:8080",
    NEXLIOX_SEARCH_DISCOVERY_SERVICE_API_KEY: "test-key",
  } as any;

  beforeEach(() => {
    client = new SearchDiscoveryServiceClient(mockConfig);
  });

  it("searchCommunitiesNearby returns empty array by default", async () => {
    const res = await client.searchCommunitiesNearby(12.34, 56.78, 1000);
    expect(res).toEqual([]);
  });
});
