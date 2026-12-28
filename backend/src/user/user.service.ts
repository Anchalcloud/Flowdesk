import { Injectable , NotFoundException, ForbiddenException,
    BadRequestException,} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class UserService {
    constructor(private prisma: PrismaService) {}
    
    //get the all  users registered
    async getAllUsers() {
        return this.prisma.user.findMany({
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                createdAt: true,
                updatedAt: true,
                isActive: true,
                canManageRoles: true,
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
    }

    //get the a specific user by ID 
    async getUserById(id: string) {
        const user = await this.prisma.user.findUnique({
            where: { id },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                createdAt: true,
                updatedAt: true,
                _count: {
                    select: {
                        requests: true,
                    },
                },
            },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        const requestStats = await this.prisma.request.groupBy({
            by: ['status'],
            where: {
                createdById: id,
            },
            
            _count: {
                status: true,
            },
        });

        const stats: Record<string, number> = {
            OPEN: 0,
            IN_PROGRESS: 0,
            RESOLVED: 0,
        };

        for (const item of requestStats) {
            stats[item.status] = item._count.status;
        }

        return {
            ...user,
            requestStats: stats,
        };
    }

    // to  get the  admin  role alottment from users 
    async changeUserRole(actorId: string, targetId: string, newRole: string) {

        // Check whether the requesting admin has permission
        const admin = await this.prisma.user.findUnique({
            where: { id: actorId },
            select: {
                role: true,
                canManageRoles: true,
            },
        });

        if (!admin || admin.role !== 'ADMIN' || !admin.canManageRoles) {
            throw new ForbiddenException('You cannot manage user roles');
        }

       // Prevent changing your own role
        if (actorId === targetId) {
            throw new BadRequestException('You cannot change your own role');
        }

        // Find the target user
        const user = await this.prisma.user.findUnique({
            where: { id: targetId },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        if (user.canManageRoles) {
            throw new ForbiddenException('Cannot change the role of the role manager');
        }

        if (!['ADMIN', 'EMPLOYEE'].includes(newRole)) {
            throw new BadRequestException('Invalid role');
        }

        return this.prisma.user.update({

            where: { id: targetId },
            data: {
                role: newRole,
            },
            
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
            },
        });
    }

    // to active or deactivate the userr account
    async updateActive(actorId: string, targetId: string, isActive: boolean){

        // Check whether the requesting admin can manage accounts
        const admin = await this.prisma.user.findUnique({
            where: { id: actorId },
            select: {
                role: true,
                canManageRoles: true,
            },
        });

        if (!admin || admin.role !== 'ADMIN' || !admin.canManageRoles) {
            throw new ForbiddenException('You cannot manage user accounts');
        }

        // Prevent changing your own account status
        if (actorId === targetId) {
            throw new BadRequestException('You cannot change your own account status');
        }

        // Find the target user
        const user = await this.prisma.user.findUnique({
            where: { id: targetId },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        // Protect the original role manager
        if (user.canManageRoles) {
            throw new ForbiddenException('Cannot change the role manager account status');
        }

        return this.prisma.user.update({
            where: { id: targetId },
            data: {
                isActive: isActive,
            },

            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                isActive: true,
            },
        });


    }

}
