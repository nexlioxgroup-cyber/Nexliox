export interface DsrDeletionRequest {
  id: string;
  userId: string;
  status: "pending" | "processing" | "completed" | "failed";
  deletedData?: any;
  createdAt: Date;
  completedAt?: Date;
}

export class DsrDeletionRequestEntity implements DsrDeletionRequest {
  id: string;
  userId: string;
  status: "pending" | "processing" | "completed" | "failed";
  deletedData?: any;
  createdAt: Date;
  completedAt?: Date;

  constructor(
    id: string,
    userId: string,
    status: "pending" | "processing" | "completed" | "failed",
    deletedData: any | undefined,
    createdAt: Date,
    completedAt: Date | undefined,
  ) {
    this.id = id;
    this.userId = userId;
    this.status = status;
    this.deletedData = deletedData;
    this.createdAt = createdAt;
    this.completedAt = completedAt;
  }

  static create(userId: string, deletedData?: any): DsrDeletionRequestEntity {
    const now = new Date();
    return new DsrDeletionRequestEntity(
      this.generateId(),
      userId,
      "pending",
      deletedData,
      now,
      undefined,
    );
  }

  private static generateId(): string {
    return `del_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  updateStatus(
    status: "pending" | "processing" | "completed" | "failed",
  ): void {
    this.status = status;
    if (status === "completed" || status === "failed") {
      this.completedAt = new Date();
    }
  }

  setDeletedData(deletedData: any): void {
    this.deletedData = deletedData;
  }
}
