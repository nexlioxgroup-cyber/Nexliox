import { Highlight } from '../models';

export interface HighlightRepository {
  create(highlight: Highlight): Promise<Highlight>;
  findByUserId(userId: string): Promise<Highlight[]>;
  update(highlight: Highlight): Promise<Highlight>;
  delete(id: string): Promise<void>;
}