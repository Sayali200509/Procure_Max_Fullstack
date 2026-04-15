declare class PurchaseOrderItemDto {
    itemName: string;
    sku?: string;
    quantity: number;
    unitPrice: number;
}
export declare class CreatePurchaseOrderDto {
    supplierId: string;
    items: PurchaseOrderItemDto[];
}
export {};
