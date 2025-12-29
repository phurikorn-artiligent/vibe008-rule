
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AssetTable } from '../components/assets/asset-table';

// Mock Router
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

// Mock Actions
vi.mock('../actions/assets', () => ({
    deleteAsset: vi.fn(),
}));
vi.mock('../actions/self-service', () => ({
    selfCheckOut: vi.fn(),
    selfCheckIn: vi.fn(),
}));

describe('Story 4.3: UI Components (Admin View)', () => {
    const mockData: any[] = [
        { 
            id: 1, 
            code: 'A1', 
            name: 'Asset 1', 
            status: 'AVAILABLE', 
            type: { name: 'Type 1' }, 
            transactions: []
        }
    ];

    const mockMetadata = { total: 1, page: 1, limit: 10, pageCount: 1 };

    it('renders Edit and Delete buttons for ADMIN role', () => {
        render(
            <AssetTable 
                data={mockData} 
                metadata={mockMetadata} 
                role="ADMIN" 
                userId="admin-1" 
            />
        );
        
        // Check for Edit/Delete icons/titles
        expect(screen.getByTitle('Edit')).toBeDefined();
        expect(screen.getByTitle('Delete')).toBeDefined();
        
        // Admin should NOT see "Check Out" for themselves generally? 
        // Spec says Admin does full CRUD. 
        // Self-service buttons are conditional on role !== ADMIN in code (lines 204).
        // Let's verify they are ABSENT.
        expect(screen.queryByText(/check out/i)).toBeNull();
    });

    it('does NOT render Edit/Delete buttons for EMPLOYEE role', () => {
        render(
            <AssetTable 
                data={mockData} 
                metadata={mockMetadata} 
                role="EMPLOYEE" 
                userId="user-1" 
            />
        );

        expect(screen.queryByTitle('Edit')).toBeNull();
        expect(screen.queryByTitle('Delete')).toBeNull();
    });
});
