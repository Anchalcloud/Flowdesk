import { Controller, Get, Req, UseGuards, Patch, Param , Query} from '@nestjs/common';
import {BadRequestException} from '@nestjs/common';
import { NotificationsService } from './notifications.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { ApiBearerAuth } from '@nestjs/swagger';

@Controller('notifications')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class NotificationsController {
    constructor(
        private readonly notificationsService: NotificationsService,
    ) {}



    //to get the notifications
    @UseGuards(JwtAuthGuard)
    @Get()
    getNotifications(
        @Req() req: any,
        @Query('filter') filter?: string,
        @Query('page') page: string = '1',
        @Query('limit') limit: string = '10',
    ) {

        if (filter && !['all', 'read', 'unread'].includes(filter)) {
            throw new BadRequestException( 'Filter must be all, read, or unread',);
        }

        return this.notificationsService.getNotifications(
            req.user.sub, 
            filter,
            Number(page),
            Number(limit), 

        );
    }



    // to get the unread marks notification
    @UseGuards(JwtAuthGuard)
    @Get('unread-count')
    getUnreadCount(@Req() req: any) {
        return this.notificationsService.getUnreadCount(req.user.sub);

    }
    
    // to mark notification read
    @UseGuards(JwtAuthGuard)
    @Patch(':id/read')
    markAsRead(
        @Param('id') notificationId: string,
        @Req() req: any) {
        return this.notificationsService.markAsRead( notificationId, req.user.sub);

    }

    // Mark all notifications as read
    @Patch('mark-all-read')
    markAllAsRead(@Req() req: any) {
        return this.notificationsService.markAllAsRead(req.user.sub);
    }
}