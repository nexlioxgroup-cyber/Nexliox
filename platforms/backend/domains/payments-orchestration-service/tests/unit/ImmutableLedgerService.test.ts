import { ImmutableLedgerServiceImpl } from '../../src/application/services/ImmutableLedgerService';
import { LedgerEntry } from '../../src/domain/models/LedgerEntry';

describe('ImmutableLedgerService', () => {
  let ledgerService: ImmutableLedgerServiceImpl;
  let mockLedgerRepository: any;

  beforeEach(() => {
    // Create mock repository
    mockLedgerRepository = {
      create: jest.fn(),
      findById: jest.fn(),
      findByUserId: jest.fn(),
      findByIdempotencyToken: jest.fn(),
      getLastEntryForUser: jest.fn(),
      verifyEntryIntegrity: jest.fn(),
    };

    ledgerService = new ImmutableLedgerServiceImpl(mockLedgerRepository);
  });

  describe('createLedgerEntry', () => {
    it('should create a new ledger entry with proper hashing', async () => {
      const userId = 'user123';
      const type = 'credit';
      const amount = 100;
      const balanceAfter = 200;
      const idempotencyToken = 'token123';

      // Mock that no existing entry exists with this token
      mockLedgerRepository.findByIdempotencyToken.mockResolvedValue(null);
      
      // Mock that there's no previous entry for this user
      mockLedgerRepository.getLastEntryForUser.mockResolvedValue(null);
      
      // Mock the creation response
      const createdEntry = {
        id: 'le_123',
        userId,
        type,
        amount,
        balanceAfter,
        idempotencyToken,
        createdAt: new Date(),
        hash: 'hash123',
        previousHash: undefined,
      };
      mockLedgerRepository.create.mockResolvedValue(createdEntry);

      const result = await ledgerService.createLedgerEntry(
        userId,
        type,
        amount,
        balanceAfter,
        idempotencyToken
      );

      expect(result).toEqual(createdEntry);
      expect(mockLedgerRepository.create).toHaveBeenCalled();
    });

    it('should return existing entry if idempotency token already exists', async () => {
      const userId = 'user123';
      const type = 'credit';
      const amount = 100;
      const balanceAfter = 200;
      const idempotencyToken = 'token123';

      // Mock that an entry already exists with this token
      const existingEntry = {
        id: 'le_456',
        userId,
        type,
        amount,
        balanceAfter,
        idempotencyToken,
        createdAt: new Date(),
        hash: 'hash456',
      };
      mockLedgerRepository.findByIdempotencyToken.mockResolvedValue(existingEntry);

      const result = await ledgerService.createLedgerEntry(
        userId,
        type,
        amount,
        balanceAfter,
        idempotencyToken
      );

      expect(result).toEqual(existingEntry);
      expect(mockLedgerRepository.create).not.toHaveBeenCalled();
    });
  });

  describe('verifyEntryIntegrity', () => {
    it('should verify entry integrity successfully', async () => {
      const entryId = 'entry123';
      const entry = {
        id: entryId,
        userId: 'user123',
        type: 'credit',
        amount: 100,
        balanceAfter: 200,
        idempotencyToken: 'token123',
        createdAt: new Date(),
        hash: 'hash123',
      };

      mockLedgerRepository.findById.mockResolvedValue(entry);
      mockLedgerRepository.verifyEntryIntegrity.mockResolvedValue(true);

      const result = await ledgerService.verifyEntryIntegrity(entryId);

      expect(result).toBe(true);
      expect(mockLedgerRepository.findById).toHaveBeenCalledWith(entryId);
      expect(mockLedgerRepository.verifyEntryIntegrity).toHaveBeenCalledWith(entry);
    });

    it('should throw error if entry not found', async () => {
      const entryId = 'nonexistent';

      mockLedgerRepository.findById.mockResolvedValue(null);

      await expect(ledgerService.verifyEntryIntegrity(entryId)).rejects.toThrow(
        `Ledger entry with ID ${entryId} not found`
      );
    });
  });

  describe('verifyLedgerChain', () => {
    it('should verify a valid ledger chain', async () => {
      const userId = 'user123';
      const entries: LedgerEntry[] = [
        {
          id: 'entry1',
          userId,
          type: 'credit',
          amount: 100,
          balanceAfter: 100,
          idempotencyToken: 'token1',
          createdAt: new Date('2023-01-01'),
          hash: 'hash1',
          previousHash: 'legacy_entry_old', // First entry has legacy previous hash
        },
        {
          id: 'entry2',
          userId,
          type: 'debit',
          amount: 50,
          balanceAfter: 50,
          idempotencyToken: 'token2',
          createdAt: new Date('2023-01-02'),
          hash: 'hash2',
          previousHash: 'hash1', // Points to previous entry
        },
      ];

      mockLedgerRepository.findByUserId.mockResolvedValue(entries);
      mockLedgerRepository.verifyEntryIntegrity.mockResolvedValue(true);

      const result = await ledgerService.verifyLedgerChain(userId);

      expect(result).toBe(true);
    });

    it('should detect invalid chain when hash linkage is broken', async () => {
      const userId = 'user123';
      const entries: LedgerEntry[] = [
        {
          id: 'entry1',
          userId,
          type: 'credit',
          amount: 100,
          balanceAfter: 100,
          idempotencyToken: 'token1',
          createdAt: new Date('2023-01-01'),
          hash: 'hash1',
          previousHash: undefined,
        },
        {
          id: 'entry2',
          userId,
          type: 'debit',
          amount: 50,
          balanceAfter: 50,
          idempotencyToken: 'token2',
          createdAt: new Date('2023-01-02'),
          hash: 'hash2',
          previousHash: 'wrong_hash', // Does not match previous entry's hash
        },
      ];

      mockLedgerRepository.findByUserId.mockResolvedValue(entries);
      mockLedgerRepository.verifyEntryIntegrity.mockResolvedValue(true);

      const result = await ledgerService.verifyLedgerChain(userId);

      expect(result).toBe(false);
    });
  });

  describe('detectTampering', () => {
    it('should detect compromised entries', async () => {
      const userId = 'user123';
      const entries: LedgerEntry[] = [
        {
          id: 'entry1',
          userId,
          type: 'credit',
          amount: 100,
          balanceAfter: 100,
          idempotencyToken: 'token1',
          createdAt: new Date('2023-01-01'),
          hash: 'hash1',
          previousHash: undefined,
        },
        {
          id: 'entry2',
          userId,
          type: 'debit',
          amount: 50,
          balanceAfter: 50,
          idempotencyToken: 'token2',
          createdAt: new Date('2023-01-02'),
          hash: 'hash2',
          previousHash: 'wrong_hash', // Compromised
        },
        {
          id: 'entry3',
          userId,
          type: 'credit',
          amount: 75,
          balanceAfter: 125,
          idempotencyToken: 'token3',
          createdAt: new Date('2023-01-03'),
          hash: 'hash3',
          previousHash: 'hash2',
        },
      ];

      mockLedgerRepository.findByUserId.mockResolvedValue(entries);
      mockLedgerRepository.verifyEntryIntegrity
        .mockResolvedValueOnce(true)
        .mockResolvedValueOnce(false) // Second entry fails integrity check
        .mockResolvedValueOnce(true);

      const result = await ledgerService.detectTampering(userId);

      expect(result).toEqual(['entry2']);
    });
  });
});