export interface ContentFormat {
  id: string;
  name: string;
  description?: string;
  formatSchema: any; // JSON schema defining the content format
  isActive: boolean;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  activatedAt?: Date;
  deactivatedAt?: Date;
}

export interface CreateContentFormatInput {
  name: string;
  description?: string;
  formatSchema: any;
  isActive?: boolean;
  createdBy: string;
}

export interface UpdateContentFormatInput {
  id: string;
  name?: string;
  description?: string;
  formatSchema?: any;
  isActive?: boolean;
  activatedAt?: Date;
  deactivatedAt?: Date;
}