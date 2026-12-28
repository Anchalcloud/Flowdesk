import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class NotificationsService {
    constructor(private prisma: PrismaService) {}
    
    // to get the notifications
    async getNotifications(
        userId: string, 
        filter?: string,
        page: number = 1,
        limit: number = 10,
    ) {

        const skip = (page - 1) * limit;

        const where = {
            recipientId: userId,
            isRead:
                filter === 'unread'
                    ? false
                    : filter === 'read'
                        ? true
                        : undefined,
            
        };

            
        const [notifications, total] = await this.prisma.$transaction([
            this.prisma.notification.findMany({
                where,
                orderBy: {
                    createdAt: 'desc',
                },
                skip,
                take: limit,
            }),

            this.prisma.notification.count({
                where,
            }),
        ]);
        
        return {
            notifications,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }



    //method to count unread notifications
    async getUnreadCount(userId: string) {
        return this.prisma.notification.count({
            where: {
                recipientId: userId,
                isRead: false,
            },
        });
    }

    // to mark the notificaiton read by user
    async markAsRead(notificationId: string, userId: string) {
        return this.prisma.notification.updateMany({
            where: {
                id: notificationId,
                recipientId: userId,
                isRead: false,
            },
            data: {
                isRead: true,
            },
        });
    }

    //markAllasRead
    async markAllAsRead(userId: string) {
        return this.prisma.notification.updateMany({
            where: {
                recipientId: userId,
                isRead: false,
            },
            data: {
                isRead: true,
            },
        });
    }
}