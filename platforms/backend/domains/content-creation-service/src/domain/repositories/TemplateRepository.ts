import { Template } from "../models/Draft";

export interface TemplateRepository {
  create(
    template: Omit<Template, "id" | "createdAt" | "usageCount">,
  ): Promise<Template>;
  findById(id: string): Promise<Template | null>;
  findByOwnerId(ownerId: string): Promise<Template[]>;
  findPublic(): Promise<Template[]>;
  update(
    id: string,
    updates: Partial<Omit<Template, "id" | "createdAt" | "ownerId">>,
  ): Promise<Template>;
  delete(id: string): Promise<boolean>;
  incrementUsageCount(id: string): Promise<Template>;
}
