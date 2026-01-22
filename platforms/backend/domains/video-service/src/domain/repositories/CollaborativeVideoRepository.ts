import { CollaborativeVideo } from '../models/CollaborativeVideo';

export interface CollaborativeVideoRepository {
  create(video: CollaborativeVideo): Promise<CollaborativeVideo>;
  findById(id: string): Promise<CollaborativeVideo | null>;
  findByUserId(userId: string, limit: number, offset: number): Promise<CollaborativeVideo[]>;
  findByCollaboratorId(collaboratorId: string, limit: number, offset: number): Promise<CollaborativeVideo[]>;
  update(id: string, updates: Partial<CollaborativeVideo>): Promise<CollaborativeVideo>;
  delete(id: string): Promise<void>;
  addCollaborator(videoId: string, collaborator: { userId: string; role: string; contribution: string; credited: boolean }): Promise<CollaborativeVideo>;
  removeCollaborator(videoId: string, userId: string): Promise<CollaborativeVideo>;
  updateCollaborator(videoId: string, userId: string, updates: Partial<{ role: string; contribution: string; credited: boolean }>): Promise<CollaborativeVideo>;
}