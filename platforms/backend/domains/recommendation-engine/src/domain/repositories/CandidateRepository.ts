import { Candidate, CandidateGenerationRequest } from '../models/Candidate';

export interface CandidateRepository {
  generateCandidates(request: CandidateGenerationRequest): Promise<Candidate[]>;
  findById(id: string): Promise<Candidate | null>;
  findByType(type: string): Promise<Candidate[]>;
  save(candidate: Candidate): Promise<Candidate>;
  deleteById(id: string): Promise<void>;
}