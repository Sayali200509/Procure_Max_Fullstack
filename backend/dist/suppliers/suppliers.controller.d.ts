import { SuppliersService } from './suppliers.service';
import { Supplier } from '@prisma/client';
export declare class SuppliersController {
    private readonly suppliersService;
    constructor(suppliersService: SuppliersService);
    getAll(): Promise<Supplier[]>;
    getById(id: string): Promise<Supplier | null>;
    create(data: {
        name: string;
        email?: string;
        phone?: string;
        organizationId: string;
    }): Promise<Supplier>;
    update(id: string, data: Partial<Supplier>): Promise<Supplier>;
    delete(id: string): Promise<{
        message: string;
    }>;
}
