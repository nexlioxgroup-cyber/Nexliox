export interface EmbeddingConsistencyCheck {
  id: string;
  modelName: string;
  modelVersion: string;
  referenceModelName?: string;
  referenceModelVersion?: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  startTime: Date;
  endTime?: Date;
  totalSamples: number;
  processedSamples: number;
  failedSamples: number;
  consistencyScore: number; // 0-1 score
  threshold: number; // Consistency threshold (e.g., 0.95)
  details: EmbeddingConsistencyDetail[];
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface EmbeddingConsistencyDetail {
  id: string;
  consistencyCheckId: string;
  sampleId: string;
  referenceEmbedding: number[];
  testEmbedding: number[];
  similarity: number; // Cosine similarity between embeddings
  status: 'pending' | 'processed' | 'failed';
  errorMessage?: string;
  processedAt?: Date;
}

export interface EmbeddingSample {
  id: string;
  text: string;
  metadata: Record<string, any>;
  createdAt: Date;
}