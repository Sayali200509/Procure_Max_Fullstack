import { PrismaService } from '../prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
export declare class UsersService {
    private prisma;
    constructor(prisma: PrismaService);
    findAll(organizationId: string): Promise<{
        name: string;
        id: string;
        email: string;
        active: boolean;
        createdAt: Date;
        role: import(".prisma/client").$Enums.UserRole;
    }[]>;
    findOne(id: string, organizationId: string): Promise<{
        name: string;
        id: string;
        email: string;
        active: boolean;
        createdAt: Date;
        role: import(".prisma/client").$Enums.UserRole;
    }>;
    create(createUserDto: CreateUserDto, organizationId: string): Promise<{
        name: string;
        id: string;
        email: string;
        active: boolean;
        createdAt: Date;
        role: import(".prisma/client").$Enums.UserRole;
    }>;
    update(id: string, updateUserDto: UpdateUserDto, organizationId: string): Promise<{
        name: string;
        id: string;
        email: string;
        active: boolean;
        createdAt: Date;
        role: import(".prisma/client").$Enums.UserRole;
    }>;
    remove(id: string, organizationId: string): Promise<{
        message: string;
    }>;
    changePassword(id: string, changePasswordDto: ChangePasswordDto, organizationId: string): Promise<{
        message: string;
    }>;
}
