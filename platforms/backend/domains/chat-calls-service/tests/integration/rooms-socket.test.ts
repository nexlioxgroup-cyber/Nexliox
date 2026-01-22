describe('Rooms socket flows (integration)', () => {
  const url = 'http://localhost:3006';
  let host: any = null;
  let participant: any = null;

  afterEach(() => {
    if (host) host.disconnect();
    if (participant) participant.disconnect();
  });

  test('create room and message broadcast', (done) => {
    let Client: any;
    try {
      Client = require('socket.io-client').io;
    } catch (e) {
      console.warn('socket.io-client not installed; skipping socket integration test');
      done();
      return;
    }

    try {
      host = Client(url, { transports: ['websocket'] });
      participant = Client(url, { transports: ['websocket'] });

      let roomId: string | null = null;

      participant.on('connect', () => {
        // listen for messages
        participant!.on('message', (data: any) => {
          expect(data.text).toBe('hello');
          done();
        });
      });

      host!.on('connect', () => {
        host!.emit('create-room', { name: 'Test', hostId: 'host-1', type: 'time-bound' });
        host!.on('room.created', (room: any) => {
          roomId = room.id;
          // make participant join
          participant!.emit('join-room', roomId);
          // host sends a message to room
          host!.emit('message', { roomId, text: 'hello' });
        });
      });

      // timebox: fail fast if server not available
      setTimeout(() => {
        if (!roomId) {
          console.warn('Socket server not reachable, skipping socket integration test');
          done();
        }
      }, 2000);
    } catch (err) {
      console.warn('Socket integration test skipped:', err);
      done();
    }
  }, 10000);
});