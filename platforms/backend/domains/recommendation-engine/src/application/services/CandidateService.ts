import { Candidate, CandidateGenerationRequest } from '@domain/models/Candidate';
import { CandidateRepository } from '@domain/repositories/CandidateRepository';

export class CandidateService {
  constructor(private candidateRepository: CandidateRepository) {}

  async generateCandidates(request: CandidateGenerationRequest): Promise<Candidate[]> {
    // Generate candidates based on user context and preferences
    return await this.candidateRepository.generateCandidates(request);
  }
  
  async getCandidateById(id: string): Promise<Candidate | null> {
    return await this.candidateRepository.findById(id);
  }
  
  async saveCandidate(candidate: Candidate): Promise<Candidate> {
    return await this.candidateRepository.save(candidate);
  }
  
  async deleteCandidate(id: string): Promise<void> {
    return await this.candidateRepository.deleteById(id);
  }
}