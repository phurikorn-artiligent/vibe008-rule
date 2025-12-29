
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AssetTable } from '../components/assets/asset-table';
import { selfCheckOut, selfCheckIn } from '../actions/self-service';

// Mock Router
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

// Mock Actions
vi.mock('../actions/self-service', () => ({
    selfCheckOut: vi.fn(),
    selfCheckIn: vi.fn(),
}));
vi.mock('../actions/assets', () => ({
    deleteAsset: vi.fn(),
}));


describe('Story 4.4: UI Components (Employee View)', () => {
    const mockAvailable = [
        { 
            id: 1, 
            code: 'A1', 
            name: 'Laptop', 
            status: 'AVAILABLE', 
            type: { name: 'Type 1' }, 
            transactions: []
        }
    ] as any[];

    const mockInUseByMe = [
        { 
            id: 2, 
            code: 'A2', 
            name: 'Mouse', 
            status: 'IN_USE', 
            type: { name: 'Type 2' }, 
            transactions: [{ userId: 'user-1', user: { name: 'Me' } }]
        }
    ] as any[];

    const mockMetadata = { total: 1, page: 1, limit: 10, pageCount: 1 };

    it('renders "Check Out" button for AVAILABLE assets if role is EMPLOYEE', () => {
        render(
            <AssetTable 
                data={mockAvailable} 
                metadata={mockMetadata} 
                role="EMPLOYEE" 
                userId="user-1" 
            />
        );
        
        expect(screen.getByText(/check out/i)).toBeDefined();
    });

    it('calls selfCheckOut when "Check Out" clicked', async () => {
        (selfCheckOut as any).mockResolvedValue({ success: true });
        render(
            <AssetTable 
                data={mockAvailable} 
                metadata={mockMetadata} 
                role="EMPLOYEE" 
                userId="user-1" 
            />
        );

        fireEvent.click(screen.getByText(/check out/i));
        
        await waitFor(() => {
            expect(selfCheckOut).toHaveBeenCalledWith(1);
        });
    });

    it('renders "Return" button for assets IN_USE by me', () => {
        render(
            <AssetTable 
                data={mockInUseByMe} 
                metadata={mockMetadata} 
                role="EMPLOYEE" 
                userId="user-1" 
            />
        );
        
        expect(screen.getByText(/return/i)).toBeDefined();
    });

    it('calls selfCheckIn when "Return" clicked', async () => {
        (selfCheckIn as any).mockResolvedValue({ success: true });
        render(
            <AssetTable 
                data={mockInUseByMe} 
                metadata={mockMetadata} 
                role="EMPLOYEE" 
                userId="user-1" 
            />
        );

        fireEvent.click(screen.getByText(/return/i));
        
        await waitFor(() => {
            expect(selfCheckIn).toHaveBeenCalledWith(2);
        });
    });
});
