
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ForgotPasswordPage from '../app/forgot-password/page';
import { sendResetLink } from '../actions/auth';

// Mock Actions
vi.mock('../actions/auth', () => ({
  sendResetLink: vi.fn(),
  resetPassword: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => ({ get: () => 'mock-token' }),
}));

describe('Story 4.2: UI Components', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('ForgotPasswordPage', () => {
        it('renders email input', () => {
            render(<ForgotPasswordPage />);
            expect(screen.getByLabelText(/email/i)).toBeDefined();
            expect(screen.getByText(/send reset link/i)).toBeDefined();
        });

        it('calls sendResetLink on submit', async () => {
             (sendResetLink as any).mockResolvedValue({ success: 'Email sent' });
             render(<ForgotPasswordPage />);

             fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'test@example.com' } });
             fireEvent.click(screen.getByText(/send reset link/i));

             await waitFor(() => {
                 expect(sendResetLink).toHaveBeenCalledWith({ email: 'test@example.com' });
                 expect(screen.getByText('Email sent')).toBeDefined();
             });
        });
    });

    // ResetPasswordPage is wrapped in Suspense and Client logic.
    // Testing the inner form would require exporting it, or we rely on integration test.
    // For now, let's verify ForgotPasswordPage as representation of the feature UI.
});
