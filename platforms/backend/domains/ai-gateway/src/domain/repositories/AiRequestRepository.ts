import { AiRequest } from "../models/AiRequest";

export interface AiRequestRepository {
  save(request: AiRequest): Promise<void>;
  findById(id: string): Promise<AiRequest | null>;
  findByInputHash(inputHash: string): Promise<AiRequest | null>;
  findByServiceAndModel(service: string, modelId: string): Promise<AiRequest[]>;
  findByUserId(userId: string): Promise<AiRequest[]>;
  deleteById(id: string): Promise<void>;
  findAllByStatus(status: string): Promise<AiRequest[]>;
}
