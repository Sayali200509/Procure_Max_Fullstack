import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PERMISSIONS, ROLE_PERMISSIONS, Role } from './permissions';

describe('ROLE_PERMISSIONS', () => {
  it('matches the recommended least-privilege matrix in the documentation', () => {
    const document = readFileSync(
      join(process.cwd(), '..', 'docs', 'permission-matrix.md'),
      'utf8',
    );
    const section = document.split(
      '## Recommended Least-Privilege Matrix v2.2',
    )[1];
    const table = section.split('\n## ')[0];
    const rows = table
      .split('\n')
      .filter((line) => line.startsWith('| ') && !line.includes('---'))
      .slice(1);
    const roleColumns = [
      Role.PURCHASE_MANAGER,
      Role.ACCOUNT_MANAGER,
      Role.INVENTORY_OFFICER,
      Role.VENDOR,
      Role.IT_ADMIN,
    ];
    const expected = Object.fromEntries(
      roleColumns.map((role) => [role, [] as string[]]),
    ) as Record<Role, string[]>;

    for (const row of rows) {
      const cells = row
        .split('|')
        .slice(1, -1)
        .map((cell) => cell.trim());
      const permission = cells[0];
      expect(PERMISSIONS).toContain(permission);

      roleColumns.forEach((role, index) => {
        if (cells[index + 1] === 'yes') {
          expected[role].push(permission);
        }
      });
    }

    for (const role of roleColumns) {
      expect(ROLE_PERMISSIONS[role]).toEqual(expected[role]);
    }
  });
});
