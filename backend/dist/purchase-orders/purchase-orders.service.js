"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PurchaseOrdersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
const client_1 = require("@prisma/client");
let PurchaseOrdersService = class PurchaseOrdersService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll(organizationId, filters) {
        const where = {
            organizationId,
        };
        if (filters.status) {
            where.status = filters.status;
        }
        if (filters.supplierId) {
            where.supplierId = filters.supplierId;
        }
        if (filters.startDate || filters.endDate) {
            where.createdAt = {};
            if (filters.startDate) {
                where.createdAt.gte = new Date(filters.startDate);
            }
            if (filters.endDate) {
                where.createdAt.lte = new Date(filters.endDate);
            }
        }
        if (filters.search) {
            where.OR = [
                { number: { contains: filters.search, mode: 'insensitive' } },
                { supplier: { name: { contains: filters.search, mode: 'insensitive' } } },
            ];
        }
        return this.prisma.purchaseOrder.findMany({
            where,
            include: {
                supplier: true,
                items: true,
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
    }
    async findOne(id, organizationId) {
        const purchaseOrder = await this.prisma.purchaseOrder.findFirst({
            where: {
                id,
                organizationId,
            },
            include: {
                supplier: true,
                items: true,
            },
        });
        if (!purchaseOrder) {
            throw new common_1.NotFoundException('Purchase order not found');
        }
        return purchaseOrder;
    }
    async create(createPurchaseOrderDto, organizationId) {
        const { supplierId, items } = createPurchaseOrderDto;
        const supplier = await this.prisma.supplier.findFirst({
            where: {
                id: supplierId,
                organizationId,
                active: true,
            },
        });
        if (!supplier) {
            throw new common_1.NotFoundException('Supplier not found');
        }
        const totalAmount = items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
        const poNumber = `PO-${Date.now()}`;
        const purchaseOrder = await this.prisma.purchaseOrder.create({
            data: {
                number: poNumber,
                supplierId,
                totalAmount,
                organizationId,
                items: {
                    create: items.map(item => ({
                        itemName: item.itemName,
                        sku: item.sku,
                        quantity: item.quantity,
                        unitPrice: item.unitPrice,
                        totalPrice: item.quantity * item.unitPrice,
                    })),
                },
            },
            include: {
                supplier: true,
                items: true,
            },
        });
        return purchaseOrder;
    }
    async update(id, updatePurchaseOrderDto, organizationId) {
        const purchaseOrder = await this.prisma.purchaseOrder.findFirst({
            where: {
                id,
                organizationId,
            },
        });
        if (!purchaseOrder) {
            throw new common_1.NotFoundException('Purchase order not found');
        }
        if (purchaseOrder.status !== client_1.PoStatus.DRAFT) {
            throw new common_1.BadRequestException('Only draft orders can be updated');
        }
        const updatedPurchaseOrder = await this.prisma.purchaseOrder.update({
            where: { id },
            data: updatePurchaseOrderDto,
            include: {
                supplier: true,
                items: true,
            },
        });
        return updatedPurchaseOrder;
    }
    async remove(id, organizationId) {
        const purchaseOrder = await this.prisma.purchaseOrder.findFirst({
            where: {
                id,
                organizationId,
            },
        });
        if (!purchaseOrder) {
            throw new common_1.NotFoundException('Purchase order not found');
        }
        if (purchaseOrder.status !== client_1.PoStatus.DRAFT) {
            throw new common_1.BadRequestException('Only draft orders can be deleted');
        }
        await this.prisma.purchaseOrder.delete({
            where: { id },
        });
        return { message: 'Purchase order deleted successfully' };
    }
    async updateStatus(id, status, organizationId, reason) {
        const purchaseOrder = await this.prisma.purchaseOrder.findFirst({
            where: {
                id,
                organizationId,
            },
        });
        if (!purchaseOrder) {
            throw new common_1.NotFoundException('Purchase order not found');
        }
        this.validateStatusTransition(purchaseOrder.status, status);
        const updatedPurchaseOrder = await this.prisma.purchaseOrder.update({
            where: { id },
            data: { status },
            include: {
                supplier: true,
                items: true,
            },
        });
        return updatedPurchaseOrder;
    }
    validateStatusTransition(currentStatus, newStatus) {
        const validTransitions = {
            [client_1.PoStatus.DRAFT]: [client_1.PoStatus.SUBMITTED],
            [client_1.PoStatus.SUBMITTED]: [client_1.PoStatus.APPROVED, client_1.PoStatus.REJECTED],
            [client_1.PoStatus.APPROVED]: [client_1.PoStatus.RECEIVED, client_1.PoStatus.COMPLETED],
            [client_1.PoStatus.REJECTED]: [],
            [client_1.PoStatus.RECEIVED]: [client_1.PoStatus.COMPLETED],
            [client_1.PoStatus.COMPLETED]: [],
        };
        if (!validTransitions[currentStatus].includes(newStatus)) {
            throw new common_1.BadRequestException(`Cannot change status from ${currentStatus} to ${newStatus}`);
        }
    }
};
exports.PurchaseOrdersService = PurchaseOrdersService;
exports.PurchaseOrdersService = PurchaseOrdersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PurchaseOrdersService);
//# sourceMappingURL=purchase-orders.service.js.map