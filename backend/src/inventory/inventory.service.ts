import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class InventoryService {
  constructor(private prisma: PrismaService) {}

  async getAllItems() {
    return this.prisma.inventoryItem.findMany({
      include: { organization: true },
    });
  }

  async getItemById(id: string) {
    return this.prisma.inventoryItem.findUnique({
      where: { id },
      include: { organization: true },
    });
  }

  async getItemBySku(sku: string) {
    return this.prisma.inventoryItem.findUnique({
      where: { sku },
      include: { organization: true },
    });
  }

  async createItem(data: any) {
    return this.prisma.inventoryItem.create({
      data,
    });
  }

  async updateItem(id: string, data: any) {
    return this.prisma.inventoryItem.update({
      where: { id },
      data,
    });
  }

  async deleteItem(id: string) {
    return this.prisma.inventoryItem.delete({
      where: { id },
    });
  }

  async getLowStockItems() {
    // Get all items and filter client-side
    const items = await this.prisma.inventoryItem.findMany();
    return items.filter(item => item.currentStock <= item.reorderLevel);
  }
}
