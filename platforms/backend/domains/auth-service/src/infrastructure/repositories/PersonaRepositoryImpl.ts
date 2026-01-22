import { PersonaRepository } from "../../domain/repositories/PersonaRepository";
import { Persona } from "../../domain/models/Persona";
import { v4 as uuidv4 } from "uuid";

export class PersonaRepositoryImpl implements PersonaRepository {
  private personas: Map<string, Persona> = new Map();

  async create(personaData: Omit<Persona, 'id' | 'createdAt' | 'updatedAt'>): Promise<Persona> {
    const persona: Persona = {
      ...personaData,
      id: uuidv4(),
      createdAt: new Date(),
      updatedAt: new Date(),
      isActive: false, // Initially not active
    };
    
    this.personas.set(persona.id, persona);
    return persona;
  }

  async findById(id: string): Promise<Persona | null> {
    const persona = this.personas.get(id);
    return persona || null;
  }

  async findByUserId(accountId: string): Promise<Persona[]> {
    return Array.from(this.personas.values()).filter(persona => persona.accountId === accountId && !persona.deletedAt);
  }

  async findByUserIdAndType(accountId: string, type: string): Promise<Persona | null> {
    const personas = Array.from(this.personas.values()).filter(
      persona => persona.accountId === accountId && persona.type === type && !persona.deletedAt
    );
    
    // Return the first one or null if none found
    return personas.length > 0 ? personas[0] : null;
  }

  async update(id: string, updates: Partial<Persona>): Promise<Persona> {
    const existingPersona = await this.findById(id);
    if (!existingPersona) {
      throw new Error(`Persona with id ${id} not found`);
    }

    const updatedPersona: Persona = {
      ...existingPersona,
      ...updates,
      updatedAt: new Date(),
    };

    this.personas.set(id, updatedPersona);
    return updatedPersona;
  }

  async delete(id: string): Promise<void> {
    const persona = await this.findById(id);
    if (!persona) {
      throw new Error(`Persona with id ${id} not found`);
    }

    // Soft delete by setting deletedAt
    await this.update(id, { deletedAt: new Date() });
  }

  async setActivePersona(accountId: string, personaId: string): Promise<void> {
    // First, get all personas for this account
    const userPersonas = await this.findByUserId(accountId);
    
    // Set all personas to inactive
    for (const persona of userPersonas) {
      if (persona.id !== personaId) {
        await this.update(persona.id, { isActive: false });
      }
    }
    
    // Set the specified persona to active
    await this.update(personaId, { isActive: true });
  }

  async getActivePersona(accountId: string): Promise<Persona | null> {
    const userPersonas = await this.findByUserId(accountId);
    const activePersona = userPersonas.find(persona => persona.isActive && !persona.deletedAt);
    return activePersona || null;
  }

  async getPersonaCount(accountId: string): Promise<number> {
    const userPersonas = await this.findByUserId(accountId);
    return userPersonas.length;
  }
}