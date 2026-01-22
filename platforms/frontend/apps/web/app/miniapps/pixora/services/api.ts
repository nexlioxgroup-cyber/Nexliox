export class PixoraApiService {
  static async getExplore() {
    // Return mock explore items
    return Promise.resolve({ items: [{ id: 'e1', type: 'post' }, { id: 'e2', type: 'reel' }] });
  }

  static async getReels() {
    return Promise.resolve({ reels: [{ id: 'r1' }, { id: 'r2' }] });
  }

  static async getPostById(id: string) {
    return Promise.resolve({ id, content: 'This is a mock pixora post' });
  }

  static async createPost(payload: { content: string; media?: File | null }) {
    // Return created post id
    return Promise.resolve({ id: 'new-post-id', ...payload });
  }
}
