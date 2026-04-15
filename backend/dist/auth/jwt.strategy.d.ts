import { PrismaService } from '../prisma.service';
declare const JwtStrategy_base: new (...args: any) => any;
export declare class JwtStrategy extends JwtStrategy_base {
    private prisma;
    constructor(prisma: PrismaService);
    validate(payload: any): Promise<{
        name: string;
        id: string;
        email: string;
        active: boolean;
        organizationId: string;
        role: import(".prisma/client").$Enums.UserRole;
    }>;
}
export {};
