export interface UserPreference {
  id: string;
  userId: string;
  category: string;
  preferenceValue: string;
  weight: number;
  personalizationOptOut?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class UserPreferenceEntity implements UserPreference {
  id: string;
  userId: string;
  category: string;
  preferenceValue: string;
  weight: number;
  personalizationOptOut?: boolean;
  createdAt: Date;
  updatedAt: Date;

  constructor(
    id: string,
    userId: string,
    category: string,
    preferenceValue: string,
    weight: number,
    personalizationOptOut: boolean | undefined,
    createdAt: Date,
    updatedAt: Date
  ) {
    this.id = id;
    this.userId = userId;
    this.category = category;
    this.preferenceValue = preferenceValue;
    this.weight = weight;
    this.personalizationOptOut = personalizationOptOut;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  static create(
    userId: string,
    category: string,
    preferenceValue: string,
    weight: number,
    personalizationOptOut?: boolean
  ): UserPreferenceEntity {
    return new UserPreferenceEntity(
      crypto.randomUUID(),
      userId,
      category,
      preferenceValue,
      weight,
      personalizationOptOut,
      new Date(),
      new Date()
    );
  }

  updateWeight(weight: number): void {
    this.weight = weight;
    this.updatedAt = new Date();
  }

  updatePreferenceValue(preferenceValue: string): void {
    this.preferenceValue = preferenceValue;
    this.updatedAt = new Date();
  }
}