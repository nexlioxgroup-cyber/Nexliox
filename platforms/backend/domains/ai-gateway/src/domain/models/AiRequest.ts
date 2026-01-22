export interface AiRequest {
  id: string;
  userId?: string;
  service: string;
  modelId: string;
  latencyClass: "real-time" | "offline";
  inputHash: string;
  status: "pending" | "processing" | "completed" | "failed";
  createdAt: Date;
  updatedAt: Date;
}

export class AiRequestEntity implements AiRequest {
  id: string;
  userId?: string;
  service: string;
  modelId: string;
  latencyClass: "real-time" | "offline";
  inputHash: string;
  status: "pending" | "processing" | "completed" | "failed";
  createdAt: Date;
  updatedAt: Date;

  constructor(
    id: string,
    userId: string | undefined,
    service: string,
    modelId: string,
    latencyClass: "real-time" | "offline",
    inputHash: string,
    status: "pending" | "processing" | "completed" | "failed",
    createdAt: Date,
    updatedAt: Date,
  ) {
    this.id = id;
    this.userId = userId;
    this.service = service;
    this.modelId = modelId;
    this.latencyClass = latencyClass;
    this.inputHash = inputHash;
    this.status = status;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  static create(
    service: string,
    modelId: string,
    latencyClass: "real-time" | "offline",
    inputHash: string,
    userId?: string,
  ): AiRequestEntity {
    const now = new Date();
    return new AiRequestEntity(
      this.generateId(),
      userId,
      service,
      modelId,
      latencyClass,
      inputHash,
      "pending",
      now,
      now,
    );
  }

  private static generateId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  updateStatus(
    status: "pending" | "processing" | "completed" | "failed",
  ): void {
    this.status = status;
    this.updatedAt = new Date();
  }
}
