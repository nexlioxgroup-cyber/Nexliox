import { CopyrightPolicy } from '../models/CopyrightPolicy';

export interface CopyrightPolicyRepository {
  create(policy: CopyrightPolicy): Promise<CopyrightPolicy>;
  findById(id: string): Promise<CopyrightPolicy | null>;
  findByReferenceId(referenceId: string): Promise<CopyrightPolicy | null>;
  findByRegion(region: string): Promise<CopyrightPolicy[]>;
  update(id: string, updates: Partial<CopyrightPolicy>): Promise<CopyrightPolicy>;
  delete(id: string): Promise<void>;
}