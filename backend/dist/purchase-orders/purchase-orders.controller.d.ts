import { PurchaseOrdersService } from './purchase-orders.service';
import { CreatePurchaseOrderDto } from './dto/create-purchase-order.dto';
import { UpdatePurchaseOrderDto } from './dto/update-purchase-order.dto';
import { FilterPurchaseOrderDto } from './dto/filter-purchase-order.dto';
export declare class PurchaseOrdersController {
    private readonly purchaseOrdersService;
    constructor(purchaseOrdersService: PurchaseOrdersService);
    findAll(filters: FilterPurchaseOrderDto, user: any): Promise<({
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
    findOne(id: string, user: any): Promise<{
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
    create(createPurchaseOrderDto: CreatePurchaseOrderDto, user: any): Promise<{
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
    update(id: string, updatePurchaseOrderDto: UpdatePurchaseOrderDto, user: any): Promise<{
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
    remove(id: string, user: any): Promise<{
        message: string;
    }>;
    submit(id: string, user: any): Promise<{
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
    approve(id: string, user: any): Promise<{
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
    reject(id: string, body: {
        reason: string;
    }, user: any): Promise<{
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
    receive(id: string, user: any): Promise<{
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
    complete(id: string, user: any): Promise<{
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
}
