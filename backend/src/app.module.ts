import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaService } from './prisma.service';
import { UsersModule } from './users/users.module';
import { SuppliersModule } from './suppliers/suppliers.module';
import { InventoryModule } from './inventory/inventory.module';
import { PurchaseOrderModule } from './purchase-orders/purchase-orders.module';

@Module({
  imports: [UsersModule, SuppliersModule, InventoryModule, PurchaseOrderModule],
  controllers: [AppController],
  providers: [AppService, PrismaService],
})
export class AppModule {}
