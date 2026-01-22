import { Pool } from 'pg';
import { v4 as uuidv4 } from 'uuid';
import { 
  Question, 
  Answer, 
  Comment, 
  QuestionCategory, 
  QuestionTag, 
  Vote, 
  KnowledgeBaseArticle, 
  FAQ,
  QuestionSearchResult,
  KnowledgeBaseSearchResult
} from '../models';
import { config } from '../config';
import { logger } from '../utils/logger';

export class KnowledgeRepository {
  private pool: Pool;

  constructor() {
    this.pool = new Pool({
      connectionString: config.DATABASE_URL,
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    });

    this.pool.on('error', (err) => {
      logger.error('Unexpected error on idle client', err);
    });
  }

  // Question methods
  async createQuestion(questionData: Omit<Question, 'id' | 'createdAt' | 'updatedAt' | 'viewsCount' | 'upvotesCount' | 'downvotesCount' | 'answersCount' | 'commentsCount' | 'isAnswered'>): Promise<Question> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO questions (id, title, content, author_id, author_name, category_id, tags, status, is_answered, is_resolved, views_count, upvotes_count, downvotes_count, answers_count, comments_count, is_pinned, is_featured, is_locked, accepted_answer_id, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, false, false, 0, 0, 0, 0, 0, $9, $10, $11, $12, NOW(), NOW())
        RETURNING id, title, content, author_id as "authorId", author_name as "authorName", category_id as "categoryId", tags, status, is_answered as "isAnswered", is_resolved as "isResolved", views_count as "viewsCount", upvotes_count as "upvotesCount", downvotes_count as "downvotesCount", answers_count as "answersCount", comments_count as "commentsCount", is_pinned as "isPinned", is_featured as "isFeatured", is_locked as "isLocked", accepted_answer_id as "acceptedAnswerId", created_at as "createdAt", updated_at as "updatedAt", deleted_at as "deletedAt"
      `;
      const values = [
        uuidv4(),
        questionData.title,
        questionData.content,
        questionData.authorId,
        questionData.authorName,
        questionData.categoryId,
        questionData.tags,
        questionData.status,
        questionData.isPinned,
        questionData.isFeatured,
        questionData.isLocked,
        questionData.acceptedAnswerId
      ];

      const result = await client.query(query, values);
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async getQuestionById(questionId: string): Promise<Question | null> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, title, content, author_id as "authorId", author_name as "authorName", category_id as "categoryId", tags, status, is_answered as "isAnswered", is_resolved as "isResolved", views_count as "viewsCount", upvotes_count as "upvotesCount", downvotes_count as "downvotesCount", answers_count as "answersCount", comments_count as "commentsCount", is_pinned as "isPinned", is_featured as "isFeatured", is_locked as "isLocked", accepted_answer_id as "acceptedAnswerId", created_at as "createdAt", updated_at as "updatedAt", deleted_at as "deletedAt"
        FROM questions
        WHERE id = $1 AND deleted_at IS NULL
      `;
      const result = await client.query(query, [questionId]);
      return result.rows[0] || null;
    } finally {
      client.release();
    }
  }

  async updateQuestion(questionId: string, questionData: Partial<Question>): Promise<Question | null> {
    const client = await this.pool.connect();
    try {
      // Build dynamic query based on provided fields
      const updateFields: string[] = [];
      const values: any[] = [];
      let valueIndex = 2;

      for (const [key, value] of Object.entries(questionData)) {
        if (key !== 'id' && key !== 'createdAt' && key !== 'updatedAt' && 
            key !== 'viewsCount' && key !== 'upvotesCount' && key !== 'downvotesCount' && 
            key !== 'answersCount' && key !== 'commentsCount' && key !== 'isAnswered') {
          updateFields.push(`${key.replace(/([A-Z])/g, '_$1').toLowerCase()} = $${valueIndex}`);
          values.push(value);
          valueIndex++;
        }
      }

      if (updateFields.length === 0) {
        return await this.getQuestionById(questionId);
      }

      values.unshift(questionId); // Add questionId as first parameter

      const query = `
        UPDATE questions
        SET ${updateFields.join(', ')}, updated_at = NOW()
        WHERE id = $1 AND deleted_at IS NULL
        RETURNING id, title, content, author_id as "authorId", author_name as "authorName", category_id as "categoryId", tags, status, is_answered as "isAnswered", is_resolved as "isResolved", views_count as "viewsCount", upvotes_count as "upvotesCount", downvotes_count as "downvotesCount", answers_count as "answersCount", comments_count as "commentsCount", is_pinned as "isPinned", is_featured as "isFeatured", is_locked as "isLocked", accepted_answer_id as "acceptedAnswerId", created_at as "createdAt", updated_at as "updatedAt", deleted_at as "deletedAt"
      `;

      const result = await client.query(query, values);
      return result.rows[0] || null;
    } finally {
      client.release();
    }
  }

  async deleteQuestion(questionId: string): Promise<boolean> {
    const client = await this.pool.connect();
    try {
      const query = `
        UPDATE questions
        SET deleted_at = NOW()
        WHERE id = $1
        RETURNING id
      `;
      const result = await client.query(query, [questionId]);
      return result.rows.length > 0;
    } finally {
      client.release();
    }
  }

  async incrementQuestionViews(questionId: string): Promise<boolean> {
    const client = await this.pool.connect();
    try {
      const query = `
        UPDATE questions
        SET views_count = views_count + 1
        WHERE id = $1 AND deleted_at IS NULL
        RETURNING id
      `;
      const result = await client.query(query, [questionId]);
      return result.rows.length > 0;
    } finally {
      client.release();
    }
  }

  // Answer methods
  async createAnswer(answerData: Omit<Answer, 'id' | 'createdAt' | 'updatedAt' | 'upvotesCount' | 'downvotesCount' | 'commentsCount'>): Promise<Answer> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO answers (id, question_id, content, author_id, author_name, is_accepted, upvotes_count, downvotes_count, comments_count, is_pinned, is_official, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, 0, 0, 0, $7, $8, NOW(), NOW())
        RETURNING id, question_id as "questionId", content, author_id as "authorId", author_name as "authorName", is_accepted as "isAccepted", upvotes_count as "upvotesCount", downvotes_count as "downvotesCount", comments_count as "commentsCount", is_pinned as "isPinned", is_official as "isOfficial", created_at as "createdAt", updated_at as "updatedAt", deleted_at as "deletedAt"
      `;
      const values = [
        uuidv4(),
        answerData.questionId,
        answerData.content,
        answerData.authorId,
        answerData.authorName,
        answerData.isAccepted,
        answerData.isPinned,
        answerData.isOfficial
      ];

      const result = await client.query(query, values);
      
      // Update answers count in questions table
      await client.query(`
        UPDATE questions 
        SET answers_count = answers_count + 1,
            is_answered = true
        WHERE id = $1
      `, [answerData.questionId]);
      
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async getAnswerById(answerId: string): Promise<Answer | null> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, question_id as "questionId", content, author_id as "authorId", author_name as "authorName", is_accepted as "isAccepted", upvotes_count as "upvotesCount", downvotes_count as "downvotesCount", comments_count as "commentsCount", is_pinned as "isPinned", is_official as "isOfficial", created_at as "createdAt", updated_at as "updatedAt", deleted_at as "deletedAt"
        FROM answers
        WHERE id = $1 AND deleted_at IS NULL
      `;
      const result = await client.query(query, [answerId]);
      return result.rows[0] || null;
    } finally {
      client.release();
    }
  }

  async getAnswersByQuestion(questionId: string): Promise<Answer[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, question_id as "questionId", content, author_id as "authorId", author_name as "authorName", is_accepted as "isAccepted", upvotes_count as "upvotesCount", downvotes_count as "downvotesCount", comments_count as "commentsCount", is_pinned as "isPinned", is_official as "isOfficial", created_at as "createdAt", updated_at as "updatedAt", deleted_at as "deletedAt"
        FROM answers
        WHERE question_id = $1 AND deleted_at IS NULL
        ORDER BY is_accepted DESC, upvotes_count DESC, created_at ASC
      `;
      const result = await client.query(query, [questionId]);
      return result.rows;
    } finally {
      client.release();
    }
  }

  async updateAnswer(answerId: string, answerData: Partial<Answer>): Promise<Answer | null> {
    const client = await this.pool.connect();
    try {
      // Build dynamic query based on provided fields
      const updateFields: string[] = [];
      const values: any[] = [];
      let valueIndex = 2;

      for (const [key, value] of Object.entries(answerData)) {
        if (key !== 'id' && key !== 'createdAt' && key !== 'updatedAt' && 
            key !== 'upvotesCount' && key !== 'downvotesCount' && key !== 'commentsCount') {
          updateFields.push(`${key.replace(/([A-Z])/g, '_$1').toLowerCase()} = $${valueIndex}`);
          values.push(value);
          valueIndex++;
        }
      }

      if (updateFields.length === 0) {
        return await this.getAnswerById(answerId);
      }

      values.unshift(answerId); // Add answerId as first parameter

      const query = `
        UPDATE answers
        SET ${updateFields.join(', ')}, updated_at = NOW()
        WHERE id = $1 AND deleted_at IS NULL
        RETURNING id, question_id as "questionId", content, author_id as "authorId", author_name as "authorName", is_accepted as "isAccepted", upvotes_count as "upvotesCount", downvotes_count as "downvotesCount", comments_count as "commentsCount", is_pinned as "isPinned", is_official as "isOfficial", created_at as "createdAt", updated_at as "updatedAt", deleted_at as "deletedAt"
      `;

      const result = await client.query(query, values);
      return result.rows[0] || null;
    } finally {
      client.release();
    }
  }

  async acceptAnswer(answerId: string, questionId: string): Promise<boolean> {
    const client = await this.pool.connect();
    try {
      // First, set all answers for this question to not accepted
      await client.query(`
        UPDATE answers
        SET is_accepted = false
        WHERE question_id = $1
      `, [questionId]);
      
      // Then accept the specific answer
      const query = `
        UPDATE answers
        SET is_accepted = true, updated_at = NOW()
        WHERE id = $1 AND deleted_at IS NULL
        RETURNING id
      `;
      const result = await client.query(query, [answerId]);
      
      if (result.rows.length > 0) {
        // Update the question to mark it as resolved
        await client.query(`
          UPDATE questions
          SET is_resolved = true, accepted_answer_id = $1
          WHERE id = $2
        `, [answerId, questionId]);
      }
      
      return result.rows.length > 0;
    } finally {
      client.release();
    }
  }

  // Comment methods
  async createComment(commentData: Omit<Comment, 'id' | 'createdAt' | 'updatedAt' | 'upvotesCount' | 'downvotesCount'>): Promise<Comment> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO comments (id, parent_id, parent_type, content, author_id, author_name, upvotes_count, downvotes_count, is_pinned, is_official, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, 0, 0, $7, $8, NOW(), NOW())
        RETURNING id, parent_id as "parentId", parent_type as "parentType", content, author_id as "authorId", author_name as "authorName", upvotes_count as "upvotesCount", downvotes_count as "downvotesCount", is_pinned as "isPinned", is_official as "isOfficial", created_at as "createdAt", updated_at as "updatedAt", deleted_at as "deletedAt"
      `;
      const values = [
        uuidv4(),
        commentData.parentId,
        commentData.parentType,
        commentData.content,
        commentData.authorId,
        commentData.authorName,
        commentData.isPinned,
        commentData.isOfficial
      ];

      const result = await client.query(query, values);
      
      // Update comments count in parent (question or answer)
      if (commentData.parentType === 'question') {
        await client.query(`
          UPDATE questions 
          SET comments_count = comments_count + 1
          WHERE id = $1
        `, [commentData.parentId]);
      } else if (commentData.parentType === 'answer') {
        await client.query(`
          UPDATE answers 
          SET comments_count = comments_count + 1
          WHERE id = $1
        `, [commentData.parentId]);
      }
      
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async getCommentsByParent(parentId: string, parentType: 'question' | 'answer'): Promise<Comment[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, parent_id as "parentId", parent_type as "parentType", content, author_id as "authorId", author_name as "authorName", upvotes_count as "upvotesCount", downvotes_count as "downvotesCount", is_pinned as "isPinned", is_official as "isOfficial", created_at as "createdAt", updated_at as "updatedAt", deleted_at as "deletedAt"
        FROM comments
        WHERE parent_id = $1 AND parent_type = $2 AND deleted_at IS NULL
        ORDER BY created_at ASC
      `;
      const result = await client.query(query, [parentId, parentType]);
      return result.rows;
    } finally {
      client.release();
    }
  }

  // Category methods
  async createQuestionCategory(categoryData: Omit<QuestionCategory, 'id' | 'createdAt' | 'updatedAt' | 'questionCount'>): Promise<QuestionCategory> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO question_categories (id, name, description, icon, color, parent_category_id, is_default, question_count, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, 0, NOW(), NOW())
        RETURNING id, name, description, icon, color, parent_category_id as "parentCategoryId", is_default as "isDefault", question_count as "questionCount", created_at as "createdAt", updated_at as "updatedAt"
      `;
      const values = [
        uuidv4(),
        categoryData.name,
        categoryData.description,
        categoryData.icon,
        categoryData.color,
        categoryData.parentCategoryId,
        categoryData.isDefault
      ];

      const result = await client.query(query, values);
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async getQuestionCategoryById(categoryId: string): Promise<QuestionCategory | null> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, name, description, icon, color, parent_category_id as "parentCategoryId", is_default as "isDefault", question_count as "questionCount", created_at as "createdAt", updated_at as "updatedAt"
        FROM question_categories
        WHERE id = $1
      `;
      const result = await client.query(query, [categoryId]);
      return result.rows[0] || null;
    } finally {
      client.release();
    }
  }

  async getAllQuestionCategories(): Promise<QuestionCategory[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, name, description, icon, color, parent_category_id as "parentCategoryId", is_default as "isDefault", question_count as "questionCount", created_at as "createdAt", updated_at as "updatedAt"
        FROM question_categories
        ORDER BY name
      `;
      const result = await client.query(query);
      return result.rows;
    } finally {
      client.release();
    }
  }

  // Tag methods
  async createQuestionTag(tagData: Omit<QuestionTag, 'id' | 'createdAt' | 'updatedAt' | 'usageCount'>): Promise<QuestionTag> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO question_tags (id, name, description, usage_count, is_moderated, created_at, updated_at)
        VALUES ($1, $2, $3, 0, $4, NOW(), NOW())
        RETURNING id, name, description, usage_count as "usageCount", is_moderated as "isModerated", created_at as "createdAt", updated_at as "updatedAt"
      `;
      const values = [
        uuidv4(),
        tagData.name,
        tagData.description,
        tagData.isModerated
      ];

      const result = await client.query(query, values);
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async getQuestionTagById(tagId: string): Promise<QuestionTag | null> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, name, description, usage_count as "usageCount", is_moderated as "isModerated", created_at as "createdAt", updated_at as "updatedAt"
        FROM question_tags
        WHERE id = $1
      `;
      const result = await client.query(query, [tagId]);
      return result.rows[0] || null;
    } finally {
      client.release();
    }
  }

  async getQuestionTagByName(tagName: string): Promise<QuestionTag | null> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, name, description, usage_count as "usageCount", is_moderated as "isModerated", created_at as "createdAt", updated_at as "updatedAt"
        FROM question_tags
        WHERE name = $1
      `;
      const result = await client.query(query, [tagName]);
      return result.rows[0] || null;
    } finally {
      client.release();
    }
  }

  // Vote methods
  async createVote(voteData: Omit<Vote, 'id' | 'createdAt' | 'updatedAt'>): Promise<Vote> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO votes (id, user_id, target_id, target_type, vote_type, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
        ON CONFLICT (user_id, target_id, target_type)
        DO UPDATE SET
          vote_type = EXCLUDED.vote_type,
          updated_at = NOW()
        RETURNING id, user_id as "userId", target_id as "targetId", target_type as "targetType", vote_type as "voteType", created_at as "createdAt", updated_at as "updatedAt"
      `;
      const values = [
        uuidv4(),
        voteData.userId,
        voteData.targetId,
        voteData.targetType,
        voteData.voteType
      ];

      const result = await client.query(query, values);
      
      // Update vote count in target table
      await this.updateVoteCounts(voteData.targetId, voteData.targetType, client);
      
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async getVoteByUserAndTarget(userId: string, targetId: string, targetType: 'question' | 'answer' | 'comment'): Promise<Vote | null> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, user_id as "userId", target_id as "targetId", target_type as "targetType", vote_type as "voteType", created_at as "createdAt", updated_at as "updatedAt"
        FROM votes
        WHERE user_id = $1 AND target_id = $2 AND target_type = $3
      `;
      const result = await client.query(query, [userId, targetId, targetType]);
      return result.rows[0] || null;
    } finally {
      client.release();
    }
  }

  private async updateVoteCounts(targetId: string, targetType: 'question' | 'answer' | 'comment', client: any) {
    // Get counts of upvotes and downvotes for the target
    const voteQuery = `
      SELECT 
        SUM(CASE WHEN vote_type = 'up' THEN 1 ELSE 0 END) as upvotes,
        SUM(CASE WHEN vote_type = 'down' THEN 1 ELSE 0 END) as downvotes
      FROM votes
      WHERE target_id = $1 AND target_type = $2
    `;
    const voteResult = await client.query(voteQuery, [targetId, targetType]);
    const { upvotes = 0, downvotes = 0 } = voteResult.rows[0] || { upvotes: 0, downvotes: 0 };

    // Update the appropriate table based on target type
    if (targetType === 'question') {
      await client.query(`
        UPDATE questions
        SET upvotes_count = $1, downvotes_count = $2
        WHERE id = $3
      `, [upvotes, downvotes, targetId]);
    } else if (targetType === 'answer') {
      await client.query(`
        UPDATE answers
        SET upvotes_count = $1, downvotes_count = $2
        WHERE id = $3
      `, [upvotes, downvotes, targetId]);
    } else if (targetType === 'comment') {
      await client.query(`
        UPDATE comments
        SET upvotes_count = $1, downvotes_count = $2
        WHERE id = $3
      `, [upvotes, downvotes, targetId]);
    }
  }

  // Knowledge Base Article methods
  async createKnowledgeBaseArticle(articleData: Omit<KnowledgeBaseArticle, 'id' | 'createdAt' | 'updatedAt' | 'viewsCount' | 'upvotesCount' | 'downvotesCount' | 'version'>): Promise<KnowledgeBaseArticle> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO knowledge_base_articles (id, title, content, author_id, author_name, category_id, tags, status, is_featured, views_count, upvotes_count, downvotes_count, is_pinned, version, last_editor_id, last_editor_name, search_vector, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 0, 0, 0, $10, 1, $11, $12, $13, NOW(), NOW())
        RETURNING id, title, content, author_id as "authorId", author_name as "authorName", category_id as "categoryId", tags, status, is_featured as "isFeatured", views_count as "viewsCount", upvotes_count as "upvotesCount", downvotes_count as "downvotesCount", is_pinned as "isPinned", version, last_editor_id as "lastEditorId", last_editor_name as "lastEditorName", search_vector as "searchVector", created_at as "createdAt", updated_at as "updatedAt", deleted_at as "deletedAt"
      `;
      const values = [
        uuidv4(),
        articleData.title,
        articleData.content,
        articleData.authorId,
        articleData.authorName,
        articleData.categoryId,
        articleData.tags,
        articleData.status,
        articleData.isFeatured,
        articleData.isPinned,
        articleData.lastEditorId,
        articleData.lastEditorName,
        articleData.searchVector
      ];

      const result = await client.query(query, values);
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async getKnowledgeBaseArticleById(articleId: string): Promise<KnowledgeBaseArticle | null> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, title, content, author_id as "authorId", author_name as "authorName", category_id as "categoryId", tags, status, is_featured as "isFeatured", views_count as "viewsCount", upvotes_count as "upvotesCount", downvotes_count as "downvotesCount", is_pinned as "isPinned", version, last_editor_id as "lastEditorId", last_editor_name as "lastEditorName", search_vector as "searchVector", created_at as "createdAt", updated_at as "updatedAt", deleted_at as "deletedAt"
        FROM knowledge_base_articles
        WHERE id = $1 AND deleted_at IS NULL
      `;
      const result = await client.query(query, [articleId]);
      return result.rows[0] || null;
    } finally {
      client.release();
    }
  }

  async getKnowledgeBaseArticlesByCategory(categoryId: string): Promise<KnowledgeBaseArticle[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, title, content, author_id as "authorId", author_name as "authorName", category_id as "categoryId", tags, status, is_featured as "isFeatured", views_count as "viewsCount", upvotes_count as "upvotesCount", downvotes_count as "downvotesCount", is_pinned as "isPinned", version, last_editor_id as "lastEditorId", last_editor_name as "lastEditorName", search_vector as "searchVector", created_at as "createdAt", updated_at as "updatedAt", deleted_at as "deletedAt"
        FROM knowledge_base_articles
        WHERE category_id = $1 AND deleted_at IS NULL AND status = 'published'
        ORDER BY is_pinned DESC, views_count DESC, created_at DESC
      `;
      const result = await client.query(query, [categoryId]);
      return result.rows;
    } finally {
      client.release();
    }
  }

  // FAQ methods
  async createFAQ(faqData: Omit<FAQ, 'id' | 'createdAt' | 'updatedAt' | 'viewsCount' | 'upvotesCount' | 'downvotesCount'>): Promise<FAQ> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO faqs (id, question, answer, category_id, tags, priority, is_featured, views_count, upvotes_count, downvotes_count, is_resolved, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, 0, 0, 0, $8, NOW(), NOW())
        RETURNING id, question, answer, category_id as "categoryId", tags, priority, is_featured as "isFeatured", views_count as "viewsCount", upvotes_count as "upvotesCount", downvotes_count as "downvotesCount", is_resolved as "isResolved", created_at as "createdAt", updated_at as "updatedAt", deleted_at as "deletedAt"
      `;
      const values = [
        uuidv4(),
        faqData.question,
        faqData.answer,
        faqData.categoryId,
        faqData.tags,
        faqData.priority,
        faqData.isFeatured,
        faqData.isResolved
      ];

      const result = await client.query(query, values);
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async getFAQById(faqId: string): Promise<FAQ | null> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, question, answer, category_id as "categoryId", tags, priority, is_featured as "isFeatured", views_count as "viewsCount", upvotes_count as "upvotesCount", downvotes_count as "downvotesCount", is_resolved as "isResolved", created_at as "createdAt", updated_at as "updatedAt", deleted_at as "deletedAt"
        FROM faqs
        WHERE id = $1 AND deleted_at IS NULL
      `;
      const result = await client.query(query, [faqId]);
      return result.rows[0] || null;
    } finally {
      client.release();
    }
  }

  async getFAQsByCategory(categoryId: string): Promise<FAQ[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, question, answer, category_id as "categoryId", tags, priority, is_featured as "isFeatured", views_count as "viewsCount", upvotes_count as "upvotesCount", downvotes_count as "downvotesCount", is_resolved as "isResolved", created_at as "createdAt", updated_at as "updatedAt", deleted_at as "deletedAt"
        FROM faqs
        WHERE category_id = $1 AND deleted_at IS NULL
        ORDER BY priority DESC, created_at ASC
      `;
      const result = await client.query(query, [categoryId]);
      return result.rows;
    } finally {
      client.release();
    }
  }

  async getAllFAQs(): Promise<FAQ[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, question, answer, category_id as "categoryId", tags, priority, is_featured as "isFeatured", views_count as "viewsCount", upvotes_count as "upvotesCount", downvotes_count as "downvotesCount", is_resolved as "isResolved", created_at as "createdAt", updated_at as "updatedAt", deleted_at as "deletedAt"
        FROM faqs
        WHERE deleted_at IS NULL
        ORDER BY priority DESC, created_at ASC
      `;
      const result = await client.query(query);
      return result.rows;
    } finally {
      client.release();
    }
  }
}