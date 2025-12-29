
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createAsset, updateAsset, deleteAsset } from '../actions/assets';
import prisma from '../lib/prisma';
import { requireAdmin } from '../lib/auth-check';

// Mock dependencies
vi.mock('../lib/prisma', () => ({
  default: {
    asset: {
      create: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  },
}));

vi.mock('../lib/auth-check', () => ({
  requireAdmin: vi.fn(),
}));

vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(),
}));


describe('Story 4.3: Admin Privileges Actions', () => {
  const mockAdmin = { id: 'admin-1', role: 'ADMIN', email: 'admin@example.com' };

  beforeEach(() => {
    vi.clearAllMocks();
    // Default authorized mock
    (requireAdmin as any).mockResolvedValue(mockAdmin);
  });

  describe('Assets Admin Actions', () => {
    it('createAsset should succeed for admin', async () => {
      (prisma.asset.findUnique as any).mockResolvedValue(null); // No duplicate code
      (prisma.asset.create as any).mockResolvedValue({ id: 1, code: 'NEW-001' });

      const result = await createAsset({
        code: 'NEW-001',
        name: 'New Asset',
        typeId: 1,
        status: 'AVAILABLE',
        price: 100
      } as any);

      expect(result.success).toBe(true);
      expect(requireAdmin).toHaveBeenCalled();
      expect(prisma.asset.create).toHaveBeenCalled();
    });

    it('updateAsset should fail if Admin check throws', async () => {
      (requireAdmin as any).mockRejectedValue(new Error('Unauthorized'));

      const result = await updateAsset(1, { name: 'Updated' });

      expect(result.success).toBe(false);
      expect(result.error).toBe('Failed to update asset');
      // Note: In real app, the try-catch catches the unauthorized error and logs it.
    });

    it('deleteAsset should succeed for admin', async () => {
      const result = await deleteAsset(1);

      expect(result.success).toBe(true);
      expect(requireAdmin).toHaveBeenCalled();
      expect(prisma.asset.delete).toHaveBeenCalledWith({ where: { id: 1 } });
    });
  });
});
