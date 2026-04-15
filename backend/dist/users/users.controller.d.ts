import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    findAll(user: any): Promise<{
        name: string;
        id: string;
        email: string;
        active: boolean;
        createdAt: Date;
        role: import(".prisma/client").$Enums.UserRole;
    }[]>;
    findOne(id: string, user: any): Promise<{
        name: string;
        id: string;
        email: string;
        active: boolean;
        createdAt: Date;
        role: import(".prisma/client").$Enums.UserRole;
    }>;
    create(createUserDto: CreateUserDto, user: any): Promise<{
        name: string;
        id: string;
        email: string;
        active: boolean;
        createdAt: Date;
        role: import(".prisma/client").$Enums.UserRole;
    }>;
    update(id: string, updateUserDto: UpdateUserDto, user: any): Promise<{
        name: string;
        id: string;
        email: string;
        active: boolean;
        createdAt: Date;
        role: import(".prisma/client").$Enums.UserRole;
    }>;
    changePassword(id: string, changePasswordDto: ChangePasswordDto, user: any): Promise<{
        message: string;
    }>;
    remove(id: string, user: any): Promise<{
        message: string;
    }>;
}
