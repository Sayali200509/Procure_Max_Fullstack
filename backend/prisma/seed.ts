import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting database seeding...');

  // Create an organization
  const org = await prisma.organization.create({
    data: {
      name: 'Acme Corporation',
    },
  });

  console.log('Organization created:', org);

  // Create users with different roles
  const hashedPassword = await bcrypt.hash('password123', 10);

  const user1 = await prisma.user.create({
    data: {
      email: 'manager@acme.com',
      name: 'John Manager',
      passwordHash: hashedPassword,
      role: 'ACCOUNT_MANAGER',
      organizationId: org.id,
    },
  });

  const user2 = await prisma.user.create({
    data: {
      email: 'inventory@acme.com',
      name: 'Jane Inventory',
      passwordHash: hashedPassword,
      role: 'INVENTORY_OFFICER',
      organizationId: org.id,
    },
  });

  const user3 = await prisma.user.create({
    data: {
      email: 'vendor@acme.com',
      name: 'Bob Vendor',
      passwordHash: hashedPassword,
      role: 'VENDOR',
      organizationId: org.id,
    },
  });

  const user4 = await prisma.user.create({
    data: {
      email: 'purchase@acme.com',
      name: 'Alice Purchase',
      passwordHash: hashedPassword,
      role: 'PURCHASE_MANAGER',
      organizationId: org.id,
    },
  });

  console.log('Users created');

  // Create suppliers
  const supplier1 = await prisma.supplier.create({
    data: {
      name: 'Tech Supplies Inc',
      email: 'contact@techsupplies.com',
      phone: '+1-555-0123',
      active: true,
      organizationId: org.id,
    },
  });

  const supplier2 = await prisma.supplier.create({
    data: {
      name: 'Global Materials Ltd',
      email: 'sales@globalmaterials.com',
      phone: '+1-555-0456',
      active: true,
      organizationId: org.id,
    },
  });

  console.log('Suppliers created');

  // Create inventory items
  await prisma.inventoryItem.create({
    data: {
      sku: 'SKU-001',
      name: 'Office Chairs',
      currentStock: 50,
      reorderLevel: 10,
      organizationId: org.id,
    },
  });

  await prisma.inventoryItem.create({
    data: {
      sku: 'SKU-002',
      name: 'Desk Lamps',
      currentStock: 25,
      reorderLevel: 5,
      organizationId: org.id,
    },
  });

  await prisma.inventoryItem.create({
    data: {
      sku: 'SKU-003',
      name: 'Computer Monitors',
      currentStock: 15,
      reorderLevel: 3,
      organizationId: org.id,
    },
  });

  console.log('Inventory items created');

  // Create purchase orders
  await prisma.purchaseOrder.create({
    data: {
      number: 'PO-001',
      status: 'PENDING',
      totalAmount: 5000,
      organizationId: org.id,
      supplierId: supplier1.id,
    },
  });

  await prisma.purchaseOrder.create({
    data: {
      number: 'PO-002',
      status: 'APPROVED',
      totalAmount: 3500,
      organizationId: org.id,
      supplierId: supplier2.id,
    },
  });

  console.log('Purchase orders created');

  console.log('Database seeding completed successfully!');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
