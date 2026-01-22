/**
 * Match Scoring Processor
 * 
 * Calculates compatibility scores between candidates and job listings:
 * - Skill matching with weighting
 * - Experience level alignment
 * - Location/remote preference matching
 * - Salary expectation matching
 * - Culture fit indicators
 */

import { Job } from 'bullmq';
import { MatchScoringData, JobResult } from '../index';
import { logger } from '../../infrastructure/logging';

// Match score result
interface MatchScore {
  userId: string;
  jobListingId: string;
  overallScore: number; // 0-100
  breakdown: {
    skillMatch: number;
    experienceMatch: number;
    locationMatch: number;
    salaryMatch: number;
    cultureFit: number;
  };
  matchedSkills: string[];
  missingSkills: string[];
  explanation: string;
  calculatedAt: Date;
}

// User profile for matching
interface UserProfile {
  userId: string;
  skills: string[];
  experienceYears: number;
  experienceLevel: 'entry' | 'mid' | 'senior' | 'lead' | 'executive';
  preferredLocations: string[];
  remotePreference: 'remote' | 'onsite' | 'hybrid' | 'flexible';
  salaryExpectation?: {
    min: number;
    max: number;
    currency: string;
  };
  industries: string[];
  workStyles: string[];
}

// Job listing for matching
interface JobListing {
  id: string;
  title: string;
  company: string;
  requiredSkills: string[];
  preferredSkills: string[];
  experienceLevel: 'entry' | 'mid' | 'senior' | 'lead' | 'executive';
  minExperienceYears: number;
  maxExperienceYears?: number;
  location: string;
  locationType: 'remote' | 'onsite' | 'hybrid';
  salary?: {
    min: number;
    max: number;
    currency: string;
  };
  industry: string;
  culture: string[];
}

// Skill taxonomy service
class SkillTaxonomyService {
  private skillSynonyms: Map<string, string[]>;
  private skillHierarchy: Map<string, string[]>;

  constructor() {
    // Build skill synonym map
    this.skillSynonyms = new Map([
      ['javascript', ['js', 'ecmascript']],
      ['typescript', ['ts']],
      ['react', ['reactjs', 'react.js']],
      ['node.js', ['nodejs', 'node']],
      ['postgresql', ['postgres', 'pgsql']],
      ['kubernetes', ['k8s']],
    ]);

    // Build skill hierarchy (parent -> children)
    this.skillHierarchy = new Map([
      ['frontend', ['react', 'vue', 'angular', 'html', 'css', 'javascript']],
      ['backend', ['node.js', 'python', 'java', 'go', 'rust']],
      ['databases', ['postgresql', 'mongodb', 'mysql', 'redis']],
      ['devops', ['docker', 'kubernetes', 'aws', 'gcp', 'terraform']],
    ]);
  }

  normalizeSkill(skill: string): string {
    const normalized = skill.toLowerCase().trim();
    
    // Check synonyms
    for (const [canonical, synonyms] of this.skillSynonyms) {
      if (synonyms.includes(normalized)) {
        return canonical;
      }
    }
    
    return normalized;
  }

  getRelatedSkills(skill: string): string[] {
    const normalized = this.normalizeSkill(skill);
    const related: string[] = [];

    // Find parent category
    for (const [category, skills] of this.skillHierarchy) {
      if (skills.includes(normalized)) {
        related.push(...skills.filter(s => s !== normalized));
        break;
      }
    }

    return related;
  }

  calculateSkillSimilarity(skill1: string, skill2: string): number {
    const n1 = this.normalizeSkill(skill1);
    const n2 = this.normalizeSkill(skill2);

    if (n1 === n2) return 1.0;

    // Check if related
    const related = this.getRelatedSkills(n1);
    if (related.includes(n2)) return 0.5;

    return 0;
  }
}

// Matching service
class MatchScoringService {
  private skillTaxonomy: SkillTaxonomyService;

  constructor() {
    this.skillTaxonomy = new SkillTaxonomyService();
  }

  calculateMatch(user: UserProfile, job: JobListing): MatchScore {
    const skillResult = this.calculateSkillMatch(user.skills, job.requiredSkills, job.preferredSkills);
    const experienceMatch = this.calculateExperienceMatch(user, job);
    const locationMatch = this.calculateLocationMatch(user, job);
    const salaryMatch = this.calculateSalaryMatch(user.salaryExpectation, job.salary);
    const cultureFit = this.calculateCultureFit(user.workStyles, job.culture);

    // Weighted overall score
    const weights = {
      skill: 0.40,
      experience: 0.25,
      location: 0.15,
      salary: 0.10,
      culture: 0.10,
    };

    const overallScore = Math.round(
      skillResult.score * weights.skill +
      experienceMatch * weights.experience +
      locationMatch * weights.location +
      salaryMatch * weights.salary +
      cultureFit * weights.culture
    );

    // Generate explanation
    const explanation = this.generateExplanation(
      overallScore,
      skillResult,
      experienceMatch,
      locationMatch,
      salaryMatch,
      job
    );

    return {
      userId: user.userId,
      jobListingId: job.id,
      overallScore,
      breakdown: {
        skillMatch: skillResult.score,
        experienceMatch,
        locationMatch,
        salaryMatch,
        cultureFit,
      },
      matchedSkills: skillResult.matched,
      missingSkills: skillResult.missing,
      explanation,
      calculatedAt: new Date(),
    };
  }

  private calculateSkillMatch(
    userSkills: string[],
    requiredSkills: string[],
    preferredSkills: string[]
  ): { score: number; matched: string[]; missing: string[] } {
    const normalizedUserSkills = userSkills.map(s => this.skillTaxonomy.normalizeSkill(s));
    const matched: string[] = [];
    const missing: string[] = [];

    // Check required skills (must-have)
    let requiredMatched = 0;
    for (const skill of requiredSkills) {
      const normalized = this.skillTaxonomy.normalizeSkill(skill);
      if (normalizedUserSkills.includes(normalized)) {
        matched.push(skill);
        requiredMatched++;
      } else {
        // Check for related skills
        const hasRelated = normalizedUserSkills.some(
          us => this.skillTaxonomy.calculateSkillSimilarity(us, normalized) > 0
        );
        if (hasRelated) {
          requiredMatched += 0.5;
        } else {
          missing.push(skill);
        }
      }
    }

    // Check preferred skills (nice-to-have)
    let preferredMatched = 0;
    for (const skill of preferredSkills) {
      const normalized = this.skillTaxonomy.normalizeSkill(skill);
      if (normalizedUserSkills.includes(normalized)) {
        matched.push(skill);
        preferredMatched++;
      }
    }

    // Calculate score
    const requiredScore = requiredSkills.length > 0
      ? (requiredMatched / requiredSkills.length) * 100
      : 100;
    
    const preferredScore = preferredSkills.length > 0
      ? (preferredMatched / preferredSkills.length) * 100
      : 0;

    // Required skills weighted more heavily
    const score = Math.round(requiredScore * 0.8 + preferredScore * 0.2);

    return { score, matched, missing };
  }

  private calculateExperienceMatch(user: UserProfile, job: JobListing): number {
    // Level matching
    const levels = ['entry', 'mid', 'senior', 'lead', 'executive'];
    const userLevel = levels.indexOf(user.experienceLevel);
    const jobLevel = levels.indexOf(job.experienceLevel);
    const levelDiff = Math.abs(userLevel - jobLevel);

    let levelScore = 100 - (levelDiff * 25); // -25 points per level difference
    levelScore = Math.max(0, levelScore);

    // Years matching
    let yearsScore = 100;
    if (user.experienceYears < job.minExperienceYears) {
      const diff = job.minExperienceYears - user.experienceYears;
      yearsScore = Math.max(0, 100 - (diff * 20)); // -20 points per year short
    } else if (job.maxExperienceYears && user.experienceYears > job.maxExperienceYears) {
      // Slightly overqualified is okay
      const diff = user.experienceYears - job.maxExperienceYears;
      yearsScore = Math.max(50, 100 - (diff * 10));
    }

    return Math.round((levelScore + yearsScore) / 2);
  }

  private calculateLocationMatch(user: UserProfile, job: JobListing): number {
    // Remote preference matching
    if (job.locationType === 'remote') {
      if (user.remotePreference === 'remote' || user.remotePreference === 'flexible') {
        return 100;
      }
      return 50; // They might consider it
    }

    if (job.locationType === 'hybrid') {
      if (user.remotePreference === 'hybrid' || user.remotePreference === 'flexible') {
        return 100;
      }
      if (user.preferredLocations.some(loc => job.location.includes(loc))) {
        return 80;
      }
      return 40;
    }

    // Onsite only
    if (user.remotePreference === 'remote') {
      return 20; // Poor match
    }

    // Check location match
    if (user.preferredLocations.some(loc => 
      job.location.toLowerCase().includes(loc.toLowerCase())
    )) {
      return 100;
    }

    return 30; // Different location
  }

  private calculateSalaryMatch(
    userExpectation?: UserProfile['salaryExpectation'],
    jobSalary?: JobListing['salary']
  ): number {
    if (!userExpectation || !jobSalary) {
      return 50; // Unknown, neutral score
    }

    if (userExpectation.currency !== jobSalary.currency) {
      // Would need currency conversion in production
      return 50;
    }

    // Check if ranges overlap
    if (jobSalary.max < userExpectation.min) {
      // Job pays less than user wants
      const gap = ((userExpectation.min - jobSalary.max) / userExpectation.min) * 100;
      return Math.max(0, 100 - gap);
    }

    if (jobSalary.min > userExpectation.max) {
      // Job pays more than user expected (good!)
      return 100;
    }

    // Ranges overlap
    const overlap = Math.min(userExpectation.max, jobSalary.max) - 
                   Math.max(userExpectation.min, jobSalary.min);
    const userRange = userExpectation.max - userExpectation.min;
    
    return Math.round(75 + (overlap / userRange) * 25);
  }

  private calculateCultureFit(userStyles: string[], jobCulture: string[]): number {
    if (userStyles.length === 0 || jobCulture.length === 0) {
      return 50; // Unknown
    }

    const matches = userStyles.filter(style => 
      jobCulture.some(c => c.toLowerCase().includes(style.toLowerCase()))
    );

    return Math.round((matches.length / userStyles.length) * 100);
  }

  private generateExplanation(
    overallScore: number,
    skillResult: { score: number; matched: string[]; missing: string[] },
    experienceMatch: number,
    locationMatch: number,
    salaryMatch: number,
    job: JobListing
  ): string {
    const parts: string[] = [];

    if (overallScore >= 80) {
      parts.push(`Strong match for ${job.title} at ${job.company}.`);
    } else if (overallScore >= 60) {
      parts.push(`Good potential match for ${job.title} at ${job.company}.`);
    } else {
      parts.push(`Partial match for ${job.title} at ${job.company}.`);
    }

    if (skillResult.matched.length > 0) {
      parts.push(`Your skills in ${skillResult.matched.slice(0, 3).join(', ')} align well.`);
    }

    if (skillResult.missing.length > 0 && skillResult.missing.length <= 3) {
      parts.push(`Consider developing skills in ${skillResult.missing.join(', ')}.`);
    }

    if (locationMatch === 100) {
      parts.push('Location/remote preferences match perfectly.');
    }

    return parts.join(' ');
  }
}

// Repository
interface MatchScoreRepository {
  saveMatchScore(score: MatchScore): Promise<void>;
  bulkSaveMatchScores(scores: MatchScore[]): Promise<void>;
  getUserProfile(userId: string): Promise<UserProfile | null>;
  getJobListing(jobId: string): Promise<JobListing | null>;
  getAllActiveJobListings(): Promise<JobListing[]>;
  getAllActiveUsers(): Promise<UserProfile[]>;
}

class MatchScoreRepositoryImpl implements MatchScoreRepository {
  async saveMatchScore(score: MatchScore): Promise<void> {
    logger.debug('Saved match score', {
      userId: score.userId,
      jobId: score.jobListingId,
      score: score.overallScore,
    });
  }

  async bulkSaveMatchScores(scores: MatchScore[]): Promise<void> {
    logger.info(`Saved ${scores.length} match scores`);
  }

  async getUserProfile(userId: string): Promise<UserProfile | null> {
    // Mock user profile
    return {
      userId,
      skills: ['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'Docker'],
      experienceYears: 5,
      experienceLevel: 'senior',
      preferredLocations: ['San Francisco', 'New York'],
      remotePreference: 'hybrid',
      salaryExpectation: { min: 150000, max: 200000, currency: 'USD' },
      industries: ['Tech', 'Fintech'],
      workStyles: ['collaborative', 'fast-paced'],
    };
  }

  async getJobListing(jobId: string): Promise<JobListing | null> {
    return {
      id: jobId,
      title: 'Senior Software Engineer',
      company: 'Tech Corp',
      requiredSkills: ['TypeScript', 'React', 'Node.js'],
      preferredSkills: ['PostgreSQL', 'Docker', 'Kubernetes'],
      experienceLevel: 'senior',
      minExperienceYears: 4,
      maxExperienceYears: 8,
      location: 'San Francisco, CA',
      locationType: 'hybrid',
      salary: { min: 160000, max: 220000, currency: 'USD' },
      industry: 'Tech',
      culture: ['collaborative', 'innovative'],
    };
  }

  async getAllActiveJobListings(): Promise<JobListing[]> {
    return [];
  }

  async getAllActiveUsers(): Promise<UserProfile[]> {
    return [];
  }
}

// Processor function
export async function processMatchScoringJob(
  job: Job<MatchScoringData>
): Promise<JobResult> {
  const startTime = Date.now();
  const { userId, jobListingId, batchMode, recalculateAll } = job.data;

  logger.info('Processing match scoring job', {
    userId,
    jobListingId,
    batchMode,
  });

  const matchingService = new MatchScoringService();
  const repository = new MatchScoreRepositoryImpl();

  try {
    let scores: MatchScore[] = [];

    if (batchMode) {
      // Batch mode: calculate all user-job combinations
      const users = await repository.getAllActiveUsers();
      const jobs = await repository.getAllActiveJobListings();
      
      let processed = 0;
      const total = users.length * jobs.length;

      for (const user of users) {
        for (const jobListing of jobs) {
          const score = matchingService.calculateMatch(user, jobListing);
          scores.push(score);
        }
        processed += jobs.length;
        await job.updateProgress(Math.round((processed / total) * 100));
      }

      await repository.bulkSaveMatchScores(scores);
    } else if (userId && jobListingId) {
      // Single match
      const user = await repository.getUserProfile(userId);
      const jobListing = await repository.getJobListing(jobListingId);

      if (!user || !jobListing) {
        throw new Error('User or job listing not found');
      }

      const score = matchingService.calculateMatch(user, jobListing);
      await repository.saveMatchScore(score);
      scores = [score];
    } else if (userId) {
      // Score user against all jobs
      const user = await repository.getUserProfile(userId);
      if (!user) throw new Error('User not found');

      const jobs = await repository.getAllActiveJobListings();
      for (const jobListing of jobs) {
        const score = matchingService.calculateMatch(user, jobListing);
        scores.push(score);
      }

      await repository.bulkSaveMatchScores(scores);
    }

    const duration = Date.now() - startTime;
    logger.info('Match scoring completed', {
      duration,
      scoresCalculated: scores.length,
      avgScore: scores.length > 0 
        ? Math.round(scores.reduce((sum, s) => sum + s.overallScore, 0) / scores.length)
        : 0,
    });

    return {
      success: true,
      data: {
        scoresCalculated: scores.length,
        topMatches: scores
          .sort((a, b) => b.overallScore - a.overallScore)
          .slice(0, 5)
          .map(s => ({ jobId: s.jobListingId, score: s.overallScore })),
      },
      duration,
    };
  } catch (error) {
    const duration = Date.now() - startTime;
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    logger.error('Match scoring failed', { error: errorMessage, duration });

    return {
      success: false,
      error: errorMessage,
      duration,
    };
  }
}

export default processMatchScoringJob;
