import { Controller, Get, Post, Put, Delete, Param, Body } from '@nestjs/common';
import { SuppliersService } from './suppliers.service';

@Controller('suppliers')
export class SuppliersController {
  constructor(private suppliersService: SuppliersService) {}

  @Get()
  async getAllSuppliers() {
    return this.suppliersService.getAllSuppliers();
  }

  @Get(':id')
  async getSupplierById(@Param('id') id: string) {
    return this.suppliersService.getSupplierById(id);
  }

  @Post()
  async createSupplier(@Body() data: any) {
    return this.suppliersService.createSupplier(data);
  }

  @Put(':id')
  async updateSupplier(@Param('id') id: string, @Body() data: any) {
    return this.suppliersService.updateSupplier(id, data);
  }

  @Delete(':id')
  async deleteSupplier(@Param('id') id: string) {
    return this.suppliersService.deleteSupplier(id);
  }
}
