import { EventEmitter } from 'events';

export type DebateState = {
  roomId: string;
  speakers: string[]; // user ids in order
  currentIndex: number;
  turnDurationMs: number;
  timer?: NodeJS.Timeout | null;
};

export class DebateManager extends EventEmitter {
  private debates: Map<string, DebateState> = new Map();

  public startDebate(roomId: string, speakers: string[], turnDurationMs: number = 30_000) {
    if (this.debates.has(roomId)) {
      this.stopDebate(roomId);
    }

    const state: DebateState = {
      roomId,
      speakers,
      currentIndex: 0,
      turnDurationMs,
      timer: null,
    };

    this.debates.set(roomId, state);
    this.scheduleNextTurn(state);
    this.emit('debate.started', { roomId, speakers });
  }

  private scheduleNextTurn(state: DebateState) {
    const speakerId = state.speakers[state.currentIndex];
    this.emit('debate.turn.started', { roomId: state.roomId, speakerId, index: state.currentIndex });

    state.timer = setTimeout(() => {
      this.emit('debate.turn.ended', { roomId: state.roomId, speakerId, index: state.currentIndex });
      // advance
      state.currentIndex = (state.currentIndex + 1) % state.speakers.length;
      this.scheduleNextTurn(state);
    }, state.turnDurationMs);
  }

  public stopDebate(roomId: string) {
    const state = this.debates.get(roomId);
    if (!state) return;
    if (state.timer) clearTimeout(state.timer);
    this.debates.delete(roomId);
    this.emit('debate.stopped', { roomId });
  }
}
