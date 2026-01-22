import { DebateManager } from '../../src/application/services/DebateManager';

describe('DebateManager', () => {
  jest.useFakeTimers();
  test('rotates turns and emits events', () => {
    const dm = new DebateManager();
    const started = jest.fn();
    const turnStarted = jest.fn();
    const turnEnded = jest.fn();

    dm.on('debate.started', started);
    dm.on('debate.turn.started', turnStarted);
    dm.on('debate.turn.ended', turnEnded);

    dm.startDebate('room1', ['a', 'b'], 1000);

    expect(started).toHaveBeenCalledWith({ roomId: 'room1', speakers: ['a', 'b'] });
    expect(turnStarted).toHaveBeenCalledWith({ roomId: 'room1', speakerId: 'a', index: 0 });

    // Advance time to trigger next turn
    jest.advanceTimersByTime(1000);

    expect(turnEnded).toHaveBeenCalledWith({ roomId: 'room1', speakerId: 'a', index: 0 });
    expect(turnStarted).toHaveBeenCalledWith({ roomId: 'room1', speakerId: 'b', index: 1 });

    dm.stopDebate('room1');
  });
});
