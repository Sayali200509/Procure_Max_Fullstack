import { Controller, Get, Post, Put, Delete, Param, Body, Query } from '@nestjs/common';
import { PurchaseOrderService } from './purchase-orders.service';

@Controller('purchase-orders')
export class PurchaseOrderController {
  constructor(private poService: PurchaseOrderService) {}

  @Get()
  async getAllOrders(@Query('status') status?: string, @Query('supplierId') supplierId?: string) {
    if (status) {
      return this.poService.getOrdersByStatus(status);
    }
    if (supplierId) {
      return this.poService.getOrdersBySupplier(supplierId);
    }
    return this.poService.getAllOrders();
  }

  @Get('number/:number')
  async getOrderByNumber(@Param('number') number: string) {
    return this.poService.getOrderByNumber(number);
  }

  @Get(':id')
  async getOrderById(@Param('id') id: string) {
    return this.poService.getOrderById(id);
  }

  @Post()
  async createOrder(@Body() data: any) {
    return this.poService.createOrder(data);
  }

  @Put(':id')
  async updateOrder(@Param('id') id: string, @Body() data: any) {
    return this.poService.updateOrder(id, data);
  }

  @Delete(':id')
  async deleteOrder(@Param('id') id: string) {
    return this.poService.deleteOrder(id);
  }
}
