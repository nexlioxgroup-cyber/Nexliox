import { CommunityRepository } from "../../src/repositories/CommunityRepository";

describe("Discovery radius endpoints (repository)", () => {
  let repo: CommunityRepository;

  beforeEach(() => {
    repo = new CommunityRepository();
  });

  it("getUserDiscoveryRadius returns null or number", async () => {
    const r = await repo.getUserDiscoveryRadius("nonexistent-user");
    expect(r === null || typeof r === 'number').toBe(true);
  });

  it("setUserDiscoveryRadius validates and sets value", async () => {
    const userId = '00000000-0000-0000-0000-000000000000';
    const val = await repo.setUserDiscoveryRadius(userId, 1200);
    expect(val).toBe(1200);

    const stored = await repo.getUserDiscoveryRadius(userId);
    expect(stored).toBe(1200);
  });
});