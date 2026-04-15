import { PoStatus } from '@prisma/client';
export declare class UpdatePurchaseOrderDto {
    supplierId?: string;
    status?: PoStatus;
    totalAmount?: number;
}
