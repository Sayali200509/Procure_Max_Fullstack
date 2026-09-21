import { PrismaClient, UserRole } from '@prisma/client';

const prisma = new PrismaClient();
const rollback = new Error('rollback integration fixture');

describe('database integrity constraints', () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('enforces append-only audit logs and organization-scoped user links', async () => {
    await expect(
      prisma.$transaction(async (transaction) => {
        const organization = await transaction.organization.create({
          data: { name: 'Integrity Test Organization' },
        });
        const otherOrganization = await transaction.organization.create({
          data: { name: 'Other Integrity Test Organization' },
        });
        const supplier = await transaction.supplier.create({
          data: {
            name: 'Integrity Test Supplier',
            organizationId: organization.id,
          },
        });
        const otherSupplier = await transaction.supplier.create({
          data: {
            name: 'Other Integrity Test Supplier',
            organizationId: otherOrganization.id,
          },
        });
        const actor = await transaction.user.create({
          data: {
            email: 'integrity.actor@example.com',
            name: 'Integrity Actor',
            role: UserRole.PURCHASE_MANAGER,
            supabaseUserId: 'integrity-actor',
            organizationId: organization.id,
          },
        });
        const auditLog = await transaction.auditLog.create({
          data: {
            actorId: actor.id,
            organizationId: organization.id,
            action: 'CREATE',
            entity: 'User',
            entityId: actor.id,
          },
        });

        await transaction.$executeRawUnsafe('SAVEPOINT audit_update_test');
        await expect(
          transaction.auditLog.update({
            where: { id: auditLog.id },
            data: { action: 'UPDATE' },
          }),
        ).rejects.toThrow('AuditLog is append-only');
        await transaction.$executeRawUnsafe(
          'ROLLBACK TO SAVEPOINT audit_update_test',
        );

        await transaction.$executeRawUnsafe('SAVEPOINT audit_delete_test');
        await expect(
          transaction.auditLog.delete({ where: { id: auditLog.id } }),
        ).rejects.toThrow('AuditLog is append-only');
        await transaction.$executeRawUnsafe(
          'ROLLBACK TO SAVEPOINT audit_delete_test',
        );

        await transaction.$executeRawUnsafe(
          'SAVEPOINT vendor_without_supplier',
        );
        await expect(
          transaction.user.create({
            data: {
              email: 'integrity.vendor@example.com',
              name: 'Invalid Vendor',
              role: UserRole.VENDOR,
              supabaseUserId: 'integrity-vendor',
              organizationId: organization.id,
            },
          }),
        ).rejects.toThrow();
        await transaction.$executeRawUnsafe(
          'ROLLBACK TO SAVEPOINT vendor_without_supplier',
        );

        await transaction.$executeRawUnsafe('SAVEPOINT admin_with_supplier');
        await expect(
          transaction.user.create({
            data: {
              email: 'integrity.admin@example.com',
              name: 'Invalid Admin',
              role: UserRole.IT_ADMIN,
              supabaseUserId: 'integrity-admin',
              organizationId: organization.id,
              supplierId: supplier.id,
            },
          }),
        ).rejects.toThrow();
        await transaction.$executeRawUnsafe(
          'ROLLBACK TO SAVEPOINT admin_with_supplier',
        );

        await transaction.$executeRawUnsafe('SAVEPOINT cross_org_supplier');
        await expect(
          transaction.user.create({
            data: {
              email: 'integrity.cross-org@example.com',
              name: 'Cross Organization User',
              role: UserRole.VENDOR,
              supabaseUserId: 'integrity-cross-org',
              organizationId: organization.id,
              supplierId: otherSupplier.id,
            },
          }),
        ).rejects.toThrow();
        await transaction.$executeRawUnsafe(
          'ROLLBACK TO SAVEPOINT cross_org_supplier',
        );

        expect(otherSupplier.organizationId).not.toBe(organization.id);
        throw rollback;
      }),
    ).rejects.toBe(rollback);
  });
});
