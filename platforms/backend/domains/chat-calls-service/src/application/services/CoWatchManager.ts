export type CoWatchState = {
  position: number; // seconds or ms depending on client; agreed to be seconds float
  playing: boolean;
  updatedAt: string; // ISO
};

export class CoWatchManager {
  private sessions: Map<string, { hostId: string; state: CoWatchState | null }>; 

  constructor() {
    this.sessions = new Map();
  }

  public setHost(roomId: string, hostId: string) {
    const existing = this.sessions.get(roomId) || { hostId, state: null };
    existing.hostId = hostId;
    this.sessions.set(roomId, existing);
  }

  public removeSession(roomId: string) {
    this.sessions.delete(roomId);
  }

  public hostUpdate(roomId: string, hostId: string, state: { position: number; playing: boolean }) {
    const session = this.sessions.get(roomId);
    if (!session) return null;
    if (session.hostId !== hostId) return null; // only host can update
    const nextState: CoWatchState = { position: state.position, playing: !!state.playing, updatedAt: new Date().toISOString() };
    session.state = nextState;
    this.sessions.set(roomId, session);
    return nextState;
  }

  public getState(roomId: string): CoWatchState | null {
    const session = this.sessions.get(roomId);
    return session ? session.state : null;
  }

  public getHost(roomId: string): string | null {
    const session = this.sessions.get(roomId);
    return session ? session.hostId : null;
  }

  public getSessions(): Array<{ roomId: string; hostId: string; state: CoWatchState | null }> {
    const out: Array<{ roomId: string; hostId: string; state: CoWatchState | null }> = [];
    for (const [roomId, session] of this.sessions.entries()) {
      out.push({ roomId, hostId: session.hostId, state: session.state });
    }
    return out;
  }
}