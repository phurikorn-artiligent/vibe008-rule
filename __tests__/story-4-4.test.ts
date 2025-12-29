
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { selfCheckOut, selfCheckIn } from '../actions/self-service';
import prisma from '../lib/prisma';
import { requireUser } from '../lib/auth-check';

// Mock dependencies
vi.mock('../lib/prisma', () => ({
  default: {
    asset: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    transaction: {
      create: vi.fn(),
      findFirst: vi.fn(),
      // Mock $transaction method
    },
    $transaction: vi.fn((callback) => callback(prisma)),
  },
}));

vi.mock('../lib/auth-check', () => ({
  requireUser: vi.fn(),
}));

vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(),
}));

describe('Story 4.4: Employee Self-Service Actions', () => {
  const mockUser = { id: 'user-123', role: 'EMPLOYEE', email: 'test@example.com' };

  beforeEach(() => {
    vi.clearAllMocks();
    // Default authorized mock
    (requireUser as any).mockResolvedValue(mockUser);
  });

  describe('selfCheckOut', () => {
    it('should fail if asset not found', async () => {
      (prisma.asset.findUnique as any).mockResolvedValue(null);

      const result = await selfCheckOut(999);
      expect(result.success).toBe(false);
      expect(result.error).toBe('Asset not found');
    });

    it('should fail if asset is not AVAILABLE', async () => {
      (prisma.asset.findUnique as any).mockResolvedValue({ id: 999, status: 'IN_USE' });

      const result = await selfCheckOut(999);
      expect(result.success).toBe(false);
      expect(result.error).toBe('Asset is not available for check-out');
    });

    it('should succeed if asset is AVAILABLE', async () => {
      (prisma.asset.findUnique as any).mockResolvedValue({ id: 1, status: 'AVAILABLE' });
      (prisma.asset.update as any).mockResolvedValue({ id: 1, status: 'IN_USE' });
      (prisma.transaction.create as any).mockResolvedValue({ id: 'tx-1' });

      const result = await selfCheckOut(1);

      expect(result.success).toBe(true);
      expect(prisma.asset.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { status: 'IN_USE' }
      });
    });
  });

  describe('selfCheckIn', () => {
    it('should fail if asset is not IN_USE', async () => {
      (prisma.transaction.findFirst as any).mockResolvedValue({ userId: mockUser.id, action: 'CHECK_OUT' });
      (prisma.asset.findUnique as any).mockResolvedValue({ id: 1, status: 'AVAILABLE' });

      const result = await selfCheckIn(1);
      expect(result.success).toBe(false);
      expect(result.error).toBe('Asset is not currently in use');
    });

    it('should fail if user is not the holder', async () => {
      (prisma.transaction.findFirst as any).mockResolvedValue({ userId: 'other-user', action: 'CHECK_OUT' });
      (prisma.asset.findUnique as any).mockResolvedValue({ id: 1, status: 'IN_USE' });

      const result = await selfCheckIn(1);
      expect(result.success).toBe(false);
      expect(result.error).toBe('You do not appear to be the current holder of this asset');
    });

    it('should succeed if conditions met', async () => {
      (prisma.transaction.findFirst as any).mockResolvedValue({ userId: mockUser.id, action: 'CHECK_OUT' });
      (prisma.asset.findUnique as any).mockResolvedValue({ id: 1, status: 'IN_USE' });

      const result = await selfCheckIn(1);

      expect(result.success).toBe(true);
      expect(prisma.asset.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { status: 'AVAILABLE' }
      });
    });
  });
});
