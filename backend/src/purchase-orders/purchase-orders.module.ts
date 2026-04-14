import { Module } from '@nestjs/common';
import { PurchaseOrderService } from './purchase-orders.service';
import { PurchaseOrderController } from './purchase-orders.controller';
import { PrismaService } from '../prisma.service';

@Module({
  providers: [PurchaseOrderService, PrismaService],
  controllers: [PurchaseOrderController],
  exports: [PurchaseOrderService],
})
export class PurchaseOrderModule {}
