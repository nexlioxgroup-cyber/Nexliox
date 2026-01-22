import { Persona } from "../models/Persona";

export interface PersonaRepository {
  create(persona: Omit<Persona, 'id' | 'createdAt' | 'updatedAt'>): Promise<Persona>;
  findById(id: string): Promise<Persona | null>;
  findByUserId(userId: string): Promise<Persona[]>;
  findByUserIdAndType(userId: string, type: string): Promise<Persona | null>;
  update(id: string, updates: Partial<Persona>): Promise<Persona>;
  delete(id: string): Promise<void>;
  setActivePersona(userId: string, personaId: string): Promise<void>;
  getActivePersona(userId: string): Promise<Persona | null>;
  getPersonaCount(userId: string): Promise<number>;
}