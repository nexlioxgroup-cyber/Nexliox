export interface DsrAnonymizationRequest {
  id: string;
  userId: string;
  status: "pending" | "processing" | "completed" | "failed";
  anonymizedFields?: any;
  createdAt: Date;
  completedAt?: Date;
}

export class DsrAnonymizationRequestEntity implements DsrAnonymizationRequest {
  id: string;
  userId: string;
  status: "pending" | "processing" | "completed" | "failed";
  anonymizedFields?: any;
  createdAt: Date;
  completedAt?: Date;

  constructor(
    id: string,
    userId: string,
    status: "pending" | "processing" | "completed" | "failed",
    anonymizedFields: any | undefined,
    createdAt: Date,
    completedAt: Date | undefined,
  ) {
    this.id = id;
    this.userId = userId;
    this.status = status;
    this.anonymizedFields = anonymizedFields;
    this.createdAt = createdAt;
    this.completedAt = completedAt;
  }

  static create(
    userId: string,
    anonymizedFields?: any,
  ): DsrAnonymizationRequestEntity {
    const now = new Date();
    return new DsrAnonymizationRequestEntity(
      this.generateId(),
      userId,
      "pending",
      anonymizedFields,
      now,
      undefined,
    );
  }

  private static generateId(): string {
    return `ano_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  updateStatus(
    status: "pending" | "processing" | "completed" | "failed",
  ): void {
    this.status = status;
    if (status === "completed" || status === "failed") {
      this.completedAt = new Date();
    }
  }

  setAnonymizedFields(anonymizedFields: any): void {
    this.anonymizedFields = anonymizedFields;
  }
}
