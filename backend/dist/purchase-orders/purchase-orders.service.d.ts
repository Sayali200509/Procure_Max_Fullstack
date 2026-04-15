import { PrismaService } from '../prisma.service';
import { CreatePurchaseOrderDto } from './dto/create-purchase-order.dto';
import { UpdatePurchaseOrderDto } from './dto/update-purchase-order.dto';
import { FilterPurchaseOrderDto } from './dto/filter-purchase-order.dto';
import { PoStatus } from '@prisma/client';
export declare class PurchaseOrdersService {
    private prisma;
    constructor(prisma: PrismaService);
    findAll(organizationId: string, filters: FilterPurchaseOrderDto): Promise<({
        supplier: {
            name: string;
            id: string;
            email: string | null;
            phone: string | null;
            active: boolean;
            organizationId: string;
            createdAt: Date;
        };
        items: {
            id: string;
            createdAt: Date;
            itemName: string;
            sku: string | null;
            quantity: number;
            unitPrice: number;
            totalPrice: number;
            poId: string;
        }[];
    } & {
        number: string;
        status: import(".prisma/client").$Enums.PoStatus;
        id: string;
        organizationId: string;
        createdAt: Date;
        supplierId: string;
        totalAmount: number;
    })[]>;
    findOne(id: string, organizationId: string): Promise<{
        supplier: {
            name: string;
            id: string;
            email: string | null;
            phone: string | null;
            active: boolean;
            organizationId: string;
            createdAt: Date;
        };
        items: {
            id: string;
            createdAt: Date;
            itemName: string;
            sku: string | null;
            quantity: number;
            unitPrice: number;
            totalPrice: number;
            poId: string;
        }[];
    } & {
        number: string;
        status: import(".prisma/client").$Enums.PoStatus;
        id: string;
        organizationId: string;
        createdAt: Date;
        supplierId: string;
        totalAmount: number;
    }>;
    create(createPurchaseOrderDto: CreatePurchaseOrderDto, organizationId: string): Promise<{
        supplier: {
            name: string;
            id: string;
            email: string | null;
            phone: string | null;
            active: boolean;
            organizationId: string;
            createdAt: Date;
        };
        items: {
            id: string;
            createdAt: Date;
            itemName: string;
            sku: string | null;
            quantity: number;
            unitPrice: number;
            totalPrice: number;
            poId: string;
        }[];
    } & {
        number: string;
        status: import(".prisma/client").$Enums.PoStatus;
        id: string;
        organizationId: string;
        createdAt: Date;
        supplierId: string;
        totalAmount: number;
    }>;
    update(id: string, updatePurchaseOrderDto: UpdatePurchaseOrderDto, organizationId: string): Promise<{
        supplier: {
            name: string;
            id: string;
            email: string | null;
            phone: string | null;
            active: boolean;
            organizationId: string;
            createdAt: Date;
        };
        items: {
            id: string;
            createdAt: Date;
            itemName: string;
            sku: string | null;
            quantity: number;
            unitPrice: number;
            totalPrice: number;
            poId: string;
        }[];
    } & {
        number: string;
        status: import(".prisma/client").$Enums.PoStatus;
        id: string;
        organizationId: string;
        createdAt: Date;
        supplierId: string;
        totalAmount: number;
    }>;
    remove(id: string, organizationId: string): Promise<{
        message: string;
    }>;
    updateStatus(id: string, status: PoStatus, organizationId: string, reason?: string): Promise<{
        supplier: {
            name: string;
            id: string;
            email: string | null;
            phone: string | null;
            active: boolean;
            organizationId: string;
            createdAt: Date;
        };
        items: {
            id: string;
            createdAt: Date;
            itemName: string;
            sku: string | null;
            quantity: number;
            unitPrice: number;
            totalPrice: number;
            poId: string;
        }[];
    } & {
        number: string;
        status: import(".prisma/client").$Enums.PoStatus;
        id: string;
        organizationId: string;
        createdAt: Date;
        supplierId: string;
        totalAmount: number;
    }>;
    private validateStatusTransition;
}
