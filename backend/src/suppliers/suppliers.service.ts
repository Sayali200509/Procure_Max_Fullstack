import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class SuppliersService {
  constructor(private prisma: PrismaService) {}

  async getAllSuppliers() {
    return this.prisma.supplier.findMany({
      include: { purchaseOrders: true },
    });
  }

  async getSupplierById(id: string) {
    return this.prisma.supplier.findUnique({
      where: { id },
      include: { purchaseOrders: true, organization: true },
    });
  }

  async createSupplier(data: any) {
    return this.prisma.supplier.create({
      data,
    });
  }

  async updateSupplier(id: string, data: any) {
    return this.prisma.supplier.update({
      where: { id },
      data,
    });
  }

  async deleteSupplier(id: string) {
    return this.prisma.supplier.delete({
      where: { id },
    });
  }
}
