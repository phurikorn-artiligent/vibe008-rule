
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { sendResetLink, resetPassword } from '../actions/auth';
import prisma from '../lib/prisma';
import { sendPasswordResetEmail } from '../lib/mail';

// Mock dependencies
vi.mock('../lib/prisma', () => ({
  default: {
    user: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    verificationToken: {
      findUnique: vi.fn(),
      create: vi.fn(),
      delete: vi.fn(),
      findFirst: vi.fn(),
    },
  },
}));

vi.mock('../lib/mail', () => ({
  sendPasswordResetEmail: vi.fn(),
}));

// Mock bcryptjs
vi.mock('bcryptjs', () => ({
  default: {
    hash: vi.fn().mockResolvedValue('hashed_password'),
    compare: vi.fn(),
  },
}));

vi.mock('../lib/tokens', () => ({
  generatePasswordResetToken: vi.fn().mockResolvedValue({
    email: 'test@example.com',
    token: 'mock-token',
    expires: new Date(Date.now() + 3600000)
  })
}));


describe('Story 4.2: Password Reset Actions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('sendResetLink', () => {
    it('should return strict success message even if email not found', async () => {
      (prisma.user.findUnique as any).mockResolvedValue(null);

      const result = await sendResetLink({ email: 'unknown@example.com' });

      expect(result.success).toBeDefined();
      expect(prisma.user.findUnique).toHaveBeenCalled();
      // Should NOT send email
      expect(sendPasswordResetEmail).not.toHaveBeenCalled();
    });

    it('should send email if user found', async () => {
      (prisma.user.findUnique as any).mockResolvedValue({ id: '1', email: 'test@example.com' });

      const result = await sendResetLink({ email: 'test@example.com' });

      expect(result.success).toBeDefined();
      expect(sendPasswordResetEmail).toHaveBeenCalled();
    });
  });

  describe('resetPassword', () => {
    it('should fail if token missing', async () => {
      const result = await resetPassword({ password: 'newpass', confirmPassword: 'newpass' }, undefined);
      expect(result.error).toBe('Missing token!');
    });

    it('should fail if token invalid', async () => {
      (prisma.verificationToken.findUnique as any).mockResolvedValue(null);
      const result = await resetPassword({ password: 'newpass', confirmPassword: 'newpass' }, 'invalid-token');
      expect(result.error).toBe('Invalid token!');
    });

    it('should succeed with valid token', async () => {
      (prisma.verificationToken.findUnique as any).mockResolvedValue({
        id: 'token-id',
        token: 'valid-token',
        email: 'test@example.com',
        expires: new Date(Date.now() + 3600000) // Future
      });
      (prisma.user.findUnique as any).mockResolvedValue({ id: 'user-1', email: 'test@example.com' });

      const result = await resetPassword({ password: 'newpass', confirmPassword: 'newpass' }, 'valid-token');

      expect(result.success).toBe('Password updated!');
      expect(prisma.user.update).toHaveBeenCalled();
      expect(prisma.verificationToken.delete).toHaveBeenCalled();
    });
  });
});
