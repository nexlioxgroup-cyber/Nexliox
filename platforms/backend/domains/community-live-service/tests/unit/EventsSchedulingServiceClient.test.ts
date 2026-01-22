import { EventsSchedulingServiceClient } from "../../src/infrastructure/services/EventsSchedulingServiceClient";

describe("EventsSchedulingServiceClient", () => {
  let client: EventsSchedulingServiceClient;
  const mockConfig = {
    NEXLIOX_EVENTS_SCHEDULING_SERVICE_URL: "http://localhost:8080",
    NEXLIOX_EVENTS_SCHEDULING_SERVICE_API_KEY: "test-key",
  } as any;

  beforeEach(() => {
    client = new EventsSchedulingServiceClient(mockConfig);
  });

  it("createEvent returns null by default", async () => {
    const ev = await client.createEvent({
      communityId: "c1",
      title: "test",
      startTime: new Date().toISOString(),
    });

    expect(ev).toBeNull();
  });

  it("notifyEventCreated doesn't throw", async () => {
    await expect(client.notifyEventCreated("e1")).resolves.not.toThrow();
  });
});
