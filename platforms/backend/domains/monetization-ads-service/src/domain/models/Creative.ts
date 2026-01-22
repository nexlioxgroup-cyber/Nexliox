export enum CreativeType {
  IMAGE = 'image',
  VIDEO = 'video',
  HTML = 'html'
}

export enum CreativeStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  PAUSED = 'paused',
  REJECTED = 'rejected'
}

export interface Creative {
  id: string;
  campaignId: string;
  name: string;
  type: CreativeType;
  status: CreativeStatus;
  url: string;
  width: number;
  height: number;
  fileSize: number;
  mimeType: string;
  metadata: any; // JSON object with additional metadata
  createdAt: Date;
  updatedAt: Date;
}