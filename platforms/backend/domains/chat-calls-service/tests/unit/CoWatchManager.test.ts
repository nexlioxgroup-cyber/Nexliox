import { CoWatchManager } from '../../src/application/services/CoWatchManager';

describe('CoWatchManager', () => {
  let mgr: CoWatchManager;

  beforeEach(() => {
    mgr = new CoWatchManager();
  });

  test('set host and host can update state', () => {
    mgr.setHost('room-1', 'host-1');
    const s = mgr.hostUpdate('room-1', 'host-1', { position: 10.5, playing: true });
    expect(s).toBeTruthy();
    expect(s!.position).toBe(10.5);
    const got = mgr.getState('room-1');
    expect(got).toEqual(s);
  });

  test('non-host update is rejected', () => {
    mgr.setHost('room-2', 'host-2');
    const s = mgr.hostUpdate('room-2', 'someone-else', { position: 5, playing: false });
    expect(s).toBeNull();
    expect(mgr.getState('room-2')).toBeNull();
  });

  test('getSessions returns sessions list', () => {
    mgr.setHost('r1', 'h1');
    mgr.setHost('r2', 'h2');
    mgr.hostUpdate('r2', 'h2', { position: 0, playing: false });
    const sessions = mgr.getSessions();
    expect(sessions.length).toBe(2);
    const s2 = sessions.find(s => s.roomId === 'r2');
    expect(s2).toBeTruthy();
    expect(s2!.state!.position).toBe(0);
  });
});