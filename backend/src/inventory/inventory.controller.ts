import { Controller, Get, Post, Put, Delete, Param, Body } from '@nestjs/common';
import { InventoryService } from './inventory.service';

@Controller('inventory')
export class InventoryController {
  constructor(private inventoryService: InventoryService) {}

  @Get()
  async getAllItems() {
    return this.inventoryService.getAllItems();
  }

  @Get('sku/:sku')
  async getItemBySku(@Param('sku') sku: string) {
    return this.inventoryService.getItemBySku(sku);
  }

  @Get(':id')
  async getItemById(@Param('id') id: string) {
    return this.inventoryService.getItemById(id);
  }

  @Get('low-stock/items')
  async getLowStockItems() {
    return this.inventoryService.getAllItems().then(items =>
      items.filter(item => item.currentStock <= item.reorderLevel)
    );
  }

  @Post()
  async createItem(@Body() data: any) {
    return this.inventoryService.createItem(data);
  }

  @Put(':id')
  async updateItem(@Param('id') id: string, @Body() data: any) {
    return this.inventoryService.updateItem(id, data);
  }

  @Delete(':id')
  async deleteItem(@Param('id') id: string) {
    return this.inventoryService.deleteItem(id);
  }
}
