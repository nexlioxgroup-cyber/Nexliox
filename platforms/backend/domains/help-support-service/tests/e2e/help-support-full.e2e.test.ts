import { HelpSupportServiceImpl } from '../../src/application/services/HelpSupportServiceImpl';
import { Ticket, TicketStatus, TicketPriority, TicketCategory } from '../../src/domain/models/Ticket';
import { FAQ } from '../../src/domain/models/FAQ';
import { KnowledgeBaseArticle } from '../../src/domain/models/KnowledgeBaseArticle';

// Mock repository implementations for e2e test
class MockTicketRepository {
  private tickets: Ticket[] = [];
  private nextId = 1;

  async create(ticketData: Omit<Ticket, 'id' | 'createdAt' | 'updatedAt'>): Promise<Ticket> {
    const ticket: Ticket = {
      id: `ticket-${this.nextId++}`,
      userId: ticketData.userId,
      subject: ticketData.subject,
      description: ticketData.description,
      category: ticketData.category,
      priority: ticketData.priority,
      status: ticketData.status,
      assignedTo: ticketData.assignedTo,
      metadata: ticketData.metadata,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.tickets.push(ticket);
    return ticket;
  }

  async findById(id: string): Promise<Ticket | null> {
    return this.tickets.find(t => t.id === id) || null;
  }

  async findByUserId(userId: string): Promise<Ticket[]> {
    return this.tickets.filter(t => t.userId === userId);
  }

  async findByStatus(status: TicketStatus): Promise<Ticket[]> {
    return this.tickets.filter(t => t.status === status);
  }

  async findByCategory(category: TicketCategory): Promise<Ticket[]> {
    return this.tickets.filter(t => t.category === category);
  }

  async update(id: string, updates: Partial<Ticket>): Promise<Ticket> {
    const ticket = this.tickets.find(t => t.id === id);
    if (!ticket) throw new Error('Ticket not found');
    
    Object.assign(ticket, updates, { updatedAt: new Date() });
    return ticket;
  }

  async delete(id: string): Promise<void> {
    const index = this.tickets.findIndex(t => t.id === id);
    if (index !== -1) {
      this.tickets.splice(index, 1);
    }
  }

  async search(query: string): Promise<Ticket[]> {
    return this.tickets.filter(t => 
      t.subject.toLowerCase().includes(query.toLowerCase()) ||
      t.description.toLowerCase().includes(query.toLowerCase())
    );
  }
}

class MockFAQRepository {
  private faqs: FAQ[] = [];
  private nextId = 1;

  async create(faqData: Omit<FAQ, 'id' | 'createdAt' | 'updatedAt'>): Promise<FAQ> {
    const faq: FAQ = {
      id: `faq-${this.nextId++}`,
      question: faqData.question,
      answer: faqData.answer,
      category: faqData.category,
      tags: faqData.tags,
      helpfulCount: 0,
      notHelpfulCount: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.faqs.push(faq);
    return faq;
  }

  async findById(id: string): Promise<FAQ | null> {
    return this.faqs.find(f => f.id === id) || null;
  }

  async findByCategory(category: string): Promise<FAQ[]> {
    return this.faqs.filter(f => f.category === category);
  }

  async search(query: string): Promise<FAQ[]> {
    return this.faqs.filter(f => 
      f.question.toLowerCase().includes(query.toLowerCase()) ||
      f.answer.toLowerCase().includes(query.toLowerCase())
    );
  }

  async updateHelpfulness(id: string, isHelpful: boolean): Promise<FAQ> {
    const faq = this.faqs.find(f => f.id === id);
    if (!faq) throw new Error('FAQ not found');
    
    if (isHelpful) {
      faq.helpfulCount = (faq.helpfulCount || 0) + 1;
    } else {
      faq.notHelpfulCount = (faq.notHelpfulCount || 0) + 1;
    }
    
    faq.updatedAt = new Date();
    return faq;
  }
}

class MockKnowledgeBaseRepository {
  private articles: KnowledgeBaseArticle[] = [];
  private nextId = 1;

  async create(articleData: Omit<KnowledgeBaseArticle, 'id' | 'createdAt' | 'updatedAt'>): Promise<KnowledgeBaseArticle> {
    const article: KnowledgeBaseArticle = {
      id: `article-${this.nextId++}`,
      title: articleData.title,
      content: articleData.content,
      category: articleData.category,
      tags: articleData.tags,
      authorId: articleData.authorId,
      viewCount: 0,
      helpfulCount: 0,
      notHelpfulCount: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.articles.push(article);
    return article;
  }

  async findById(id: string): Promise<KnowledgeBaseArticle | null> {
    return this.articles.find(a => a.id === id) || null;
  }

  async findByCategory(category: string): Promise<KnowledgeBaseArticle[]> {
    return this.articles.filter(a => a.category === category);
  }

  async search(query: string): Promise<KnowledgeBaseArticle[]> {
    return this.articles.filter(a => 
      a.title.toLowerCase().includes(query.toLowerCase()) ||
      a.content.toLowerCase().includes(query.toLowerCase())
    );
  }

  async incrementViewCount(id: string): Promise<KnowledgeBaseArticle> {
    const article = this.articles.find(a => a.id === id);
    if (!article) throw new Error('Article not found');
    
    article.viewCount = (article.viewCount || 0) + 1;
    article.updatedAt = new Date();
    return article;
  }

  async updateHelpfulness(id: string, isHelpful: boolean): Promise<KnowledgeBaseArticle> {
    const article = this.articles.find(a => a.id === id);
    if (!article) throw new Error('Article not found');
    
    if (isHelpful) {
      article.helpfulCount = (article.helpfulCount || 0) + 1;
    } else {
      article.notHelpfulCount = (article.notHelpfulCount || 0) + 1;
    }
    
    article.updatedAt = new Date();
    return article;
  }
}

describe('HelpSupportService End-to-End Test', () => {
  let helpSupportService: HelpSupportServiceImpl;
  let mockTicketRepository: MockTicketRepository;
  let mockFAQRepository: MockFAQRepository;
  let mockKnowledgeBaseRepository: MockKnowledgeBaseRepository;

  beforeAll(() => {
    // Initialize mock repositories
    mockTicketRepository = new MockTicketRepository();
    mockFAQRepository = new MockFAQRepository();
    mockKnowledgeBaseRepository = new MockKnowledgeBaseRepository();
    
    // Initialize service with mock repositories
    helpSupportService = new HelpSupportServiceImpl(
      mockTicketRepository as any,
      mockFAQRepository as any,
      mockKnowledgeBaseRepository as any
    );
  });

  describe('Complete Help Support Workflow', () => {
    it('should handle the complete help support workflow from user request to resolution', async () => {
      // Step 1: User searches for help before creating a ticket
      console.log('Step 1: User searches for help');
      
      // Create some FAQ entries for search
      await helpSupportService.createFAQ({
        question: 'How do I reset my password?',
        answer: 'You can reset your password by clicking on the "Forgot Password" link on the login page.',
        category: 'Account',
        tags: ['password', 'reset', 'account']
      });
      
      await helpSupportService.createFAQ({
        question: 'How do I upload a video?',
        answer: 'To upload a video, go to your profile and click the "Upload" button.',
        category: 'Content',
        tags: ['video', 'upload', 'content']
      });
      
      // User searches for help
      const searchResults = await helpSupportService.searchHelp('password');
      expect(searchResults).toHaveLength(1);
      expect(searchResults[0].question).toContain('password');
      
      // User finds a relevant FAQ and rates it as helpful
      const faq = searchResults[0];
      await helpSupportService.rateFAQHelpfulness(faq.id, true);
      
      // Verify the helpfulness rating was updated
      const updatedFAQ = await mockFAQRepository.findById(faq.id);
      expect(updatedFAQ?.helpfulCount).toBe(1);
      
      // Step 2: User creates a support ticket because FAQ didn't solve their problem
      console.log('Step 2: User creates a support ticket');
      
      const ticket = await helpSupportService.createTicket({
        userId: 'user123',
        subject: 'Unable to reset password',
        description: 'I tried to reset my password but the reset link is not working.',
        category: TicketCategory.ACCOUNT,
        priority: TicketPriority.HIGH,
        status: TicketStatus.OPEN
      });
      
      expect(ticket).toHaveProperty('id');
      expect(ticket.subject).toBe('Unable to reset password');
      expect(ticket.status).toBe(TicketStatus.OPEN);
      
      // Step 3: Support agent updates ticket status and assigns it
      console.log('Step 3: Support agent processes the ticket');
      
      const updatedTicket = await helpSupportService.updateTicket(ticket.id, {
        status: TicketStatus.IN_PROGRESS,
        assignedTo: 'agent456'
      });
      
      expect(updatedTicket.status).toBe(TicketStatus.IN_PROGRESS);
      expect(updatedTicket.assignedTo).toBe('agent456');
      
      // Step 4: Support agent resolves the ticket
      console.log('Step 4: Support agent resolves the ticket');
      
      const resolvedTicket = await helpSupportService.updateTicket(ticket.id, {
        status: TicketStatus.RESOLVED,
        metadata: {
          resolution: 'User needed to clear browser cache. Issue resolved.'
        }
      });
      
      expect(resolvedTicket.status).toBe(TicketStatus.RESOLVED);
      expect(resolvedTicket.metadata?.resolution).toBe('User needed to clear browser cache. Issue resolved.');
      
      // Step 5: User rates the ticket resolution
      console.log('Step 5: User rates the ticket resolution');
      
      const ratedTicket = await helpSupportService.rateTicketResolution(ticket.id, 5);
      expect(ratedTicket.metadata?.satisfactionRating).toBe(5);
      
      // Step 6: Create a knowledge base article from the resolution
      console.log('Step 6: Create knowledge base article from resolution');
      
      const article = await helpSupportService.createKnowledgeBaseArticle({
        title: 'Password Reset Link Not Working',
        content: 'If you are unable to use the password reset link, try clearing your browser cache and cookies. This often resolves the issue.',
        category: 'Account',
        tags: ['password', 'reset', 'browser', 'cache'],
        authorId: 'agent456'
      });
      
      expect(article).toHaveProperty('id');
      expect(article.title).toBe('Password Reset Link Not Working');
      
      // Step 7: User searches for the new knowledge base article
      console.log('Step 7: User searches for knowledge base article');
      
      const kbSearchResults = await helpSupportService.searchKnowledgeBase('password reset');
      expect(kbSearchResults).toHaveLength(1);
      expect(kbSearchResults[0].title).toBe('Password Reset Link Not Working');
      
      // User views the article
      const viewedArticle = await helpSupportService.viewKnowledgeBaseArticle(article.id);
      expect(viewedArticle.viewCount).toBe(1);
      
      // User rates the article as helpful
      const ratedArticle = await helpSupportService.rateKnowledgeBaseArticleHelpfulness(article.id, true);
      expect(ratedArticle.helpfulCount).toBe(1);
      
      console.log('Complete help support workflow completed successfully');
    }, 15000); // 15 second timeout for this test

    it('should handle multiple concurrent user requests efficiently', async () => {
      // Create multiple users submitting tickets simultaneously
      const users = ['user1', 'user2', 'user3', 'user4', 'user5'];
      const categories = [TicketCategory.ACCOUNT, TicketCategory.CONTENT, TicketCategory.PAYMENT, TicketCategory.TECHNICAL];
      
      // Create tickets concurrently
      const ticketPromises = users.map((userId, index) => 
        helpSupportService.createTicket({
          userId,
          subject: `Issue with ${categories[index % categories.length]}`,
          description: `User ${userId} is experiencing problems with ${categories[index % categories.length]}`,
          category: categories[index % categories.length],
          priority: index % 3 === 0 ? TicketPriority.HIGH : 
                   index % 3 === 1 ? TicketPriority.NORMAL : 
                   TicketPriority.LOW,
          status: TicketStatus.OPEN
        })
      );
      
      const tickets = await Promise.all(ticketPromises);
      
      // Verify all tickets were created
      expect(tickets).toHaveLength(users.length);
      tickets.forEach((ticket, index) => {
        expect(ticket.userId).toBe(users[index]);
        expect(ticket.status).toBe(TicketStatus.OPEN);
      });
      
      // Process tickets concurrently
      const processPromises = tickets.map((ticket, index) => 
        helpSupportService.updateTicket(ticket.id, {
          status: TicketStatus.IN_PROGRESS,
          assignedTo: `agent${index + 1}`
        })
      );
      
      const processedTickets = await Promise.all(processPromises);
      
      // Verify all tickets were processed
      processedTickets.forEach((ticket, index) => {
        expect(ticket.status).toBe(TicketStatus.IN_PROGRESS);
        expect(ticket.assignedTo).toBe(`agent${index + 1}`);
      });
      
      console.log(`Processed ${tickets.length} tickets concurrently`);
    }, 10000); // 10 second timeout for this test

    it('should handle FAQ and knowledge base management workflow', async () => {
      // Create multiple FAQ entries
      const faqPromises = [
        helpSupportService.createFAQ({
          question: 'How do I change my email address?',
          answer: 'Go to Settings > Account > Email to change your email address.',
          category: 'Account',
          tags: ['email', 'account', 'settings']
        }),
        helpSupportService.createFAQ({
          question: 'How do I delete my account?',
          answer: 'Go to Settings > Account > Delete Account to permanently delete your account.',
          category: 'Account',
          tags: ['delete', 'account', 'settings']
        }),
        helpSupportService.createFAQ({
          question: 'How do I enable two-factor authentication?',
          answer: 'Go to Settings > Security > Two-Factor Authentication to enable 2FA.',
          category: 'Security',
          tags: ['2fa', 'security', 'authentication']
        })
      ];
      
      const faqs = await Promise.all(faqPromises);
      expect(faqs).toHaveLength(3);
      
      // Rate FAQs for helpfulness
      await helpSupportService.rateFAQHelpfulness(faqs[0].id, true);
      await helpSupportService.rateFAQHelpfulness(faqs[1].id, false);
      await helpSupportService.rateFAQHelpfulness(faqs[2].id, true);
      await helpSupportService.rateFAQHelpfulness(faqs[2].id, true); // Rate the same FAQ twice
      
      // Verify helpfulness counts
      const updatedFAQ1 = await mockFAQRepository.findById(faqs[0].id);
      const updatedFAQ2 = await mockFAQRepository.findById(faqs[1].id);
      const updatedFAQ3 = await mockFAQRepository.findById(faqs[2].id);
      
      expect(updatedFAQ1?.helpfulCount).toBe(1);
      expect(updatedFAQ2?.notHelpfulCount).toBe(1);
      expect(updatedFAQ3?.helpfulCount).toBe(2);
      
      // Create knowledge base articles
      const articlePromises = [
        helpSupportService.createKnowledgeBaseArticle({
          title: 'Account Management Guide',
          content: 'This guide explains how to manage your account settings.',
          category: 'Account',
          tags: ['account', 'settings', 'guide'],
          authorId: 'admin1'
        }),
        helpSupportService.createKnowledgeBaseArticle({
          title: 'Security Best Practices',
          content: 'Follow these best practices to keep your account secure.',
          category: 'Security',
          tags: ['security', 'best-practices', 'guide'],
          authorId: 'admin1'
        })
      ];
      
      const articles = await Promise.all(articlePromises);
      expect(articles).toHaveLength(2);
      
      // View articles
      await helpSupportService.viewKnowledgeBaseArticle(articles[0].id);
      await helpSupportService.viewKnowledgeBaseArticle(articles[0].id); // View twice
      await helpSupportService.viewKnowledgeBaseArticle(articles[1].id);
      
      // Rate articles
      await helpSupportService.rateKnowledgeBaseArticleHelpfulness(articles[0].id, true);
      await helpSupportService.rateKnowledgeBaseArticleHelpfulness(articles[1].id, true);
      await helpSupportService.rateKnowledgeBaseArticleHelpfulness(articles[1].id, false);
      
      // Verify view counts and helpfulness ratings
      const viewedArticle1 = await mockKnowledgeBaseRepository.findById(articles[0].id);
      const viewedArticle2 = await mockKnowledgeBaseRepository.findById(articles[1].id);
      
      expect(viewedArticle1?.viewCount).toBe(2);
      expect(viewedArticle1?.helpfulCount).toBe(1);
      expect(viewedArticle2?.viewCount).toBe(1);
      expect(viewedArticle2?.helpfulCount).toBe(1);
      expect(viewedArticle2?.notHelpfulCount).toBe(1);
      
      console.log('FAQ and knowledge base management workflow completed successfully');
    }, 15000); // 15 second timeout for this test
  });
});