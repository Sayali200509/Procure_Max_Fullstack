import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class PurchaseOrderService {
  constructor(private prisma: PrismaService) {}

  async getAllOrders() {
    return this.prisma.purchaseOrder.findMany({
      include: { supplier: true, organization: true },
    });
  }

  async getOrderById(id: string) {
    return this.prisma.purchaseOrder.findUnique({
      where: { id },
      include: { supplier: true, organization: true },
    });
  }

  async getOrderByNumber(number: string) {
    return this.prisma.purchaseOrder.findUnique({
      where: { number },
      include: { supplier: true, organization: true },
    });
  }

  async createOrder(data: any) {
    return this.prisma.purchaseOrder.create({
      data,
      include: { supplier: true, organization: true },
    });
  }

  async updateOrder(id: string, data: any) {
    return this.prisma.purchaseOrder.update({
      where: { id },
      data,
      include: { supplier: true, organization: true },
    });
  }

  async deleteOrder(id: string) {
    return this.prisma.purchaseOrder.delete({
      where: { id },
    });
  }

  async getOrdersByStatus(status: string) {
    return this.prisma.purchaseOrder.findMany({
      where: { status },
      include: { supplier: true, organization: true },
    });
  }

  async getOrdersBySupplier(supplierId: string) {
    return this.prisma.purchaseOrder.findMany({
      where: { supplierId },
      include: { supplier: true, organization: true },
    });
  }
}
