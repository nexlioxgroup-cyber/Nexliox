import { EphemeralBlob } from "../models/EphemeralBlob";

export interface EphemeralBlobRepository {
  create(
    blob: Omit<EphemeralBlob, "id" | "createdAt" | "expiresAt">,
  ): Promise<EphemeralBlob>;
  findById(id: string): Promise<EphemeralBlob | null>;
  findExpiredBlobs(limit?: number): Promise<EphemeralBlob[]>;
  deleteExpiredBlobs(): Promise<number>;
  deleteById(id: string): Promise<void>;
}
