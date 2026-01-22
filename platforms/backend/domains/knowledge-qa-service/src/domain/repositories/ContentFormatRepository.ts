import { ContentFormat, CreateContentFormatInput, UpdateContentFormatInput } from '@domain/models/ContentFormat';

export interface ContentFormatRepository {
  create(input: CreateContentFormatInput): Promise<ContentFormat>;
  findById(id: string): Promise<ContentFormat | null>;
  findByName(name: string): Promise<ContentFormat | null>;
  findByActiveStatus(isActive: boolean): Promise<ContentFormat[]>;
  update(input: UpdateContentFormatInput): Promise<ContentFormat>;
  delete(id: string): Promise<boolean>;
  activate(id: string): Promise<ContentFormat | null>;
  deactivate(id: string): Promise<ContentFormat | null>;
}