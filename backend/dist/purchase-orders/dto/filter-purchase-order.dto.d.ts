import { PoStatus } from '@prisma/client';
export declare class FilterPurchaseOrderDto {
    status?: PoStatus;
    supplierId?: string;
    startDate?: string;
    endDate?: string;
    search?: string;
}
