import { Injectable , BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class DashboardService {
    constructor(private readonly prisma: PrismaService) {}

    async getSummary(userId: string, role: string) {
        const where = role === 'ADMIN'
           ? {}
           : { createdById: userId };

        const [
            totalRequests,
            openRequests,
            inProgressRequests,
            resolvedRequests,
            lowPriority,
            mediumPriority,
            highPriority,
        ] = await Promise.all([
            
            this.prisma.request.count({ where }),
            this.prisma.request.count({ where: { ...where, status: 'OPEN' } }),
            this.prisma.request.count({ where: { ...where, status: 'IN_PROGRESS' } }),
            this.prisma.request.count({ where: { ...where, status: 'RESOLVED' } }),
            this.prisma.request.count({ where: { ...where, priority: 'LOW' } }),
            this.prisma.request.count({ where: { ...where, priority: 'MEDIUM' } }),
            this.prisma.request.count({ where: { ...where, priority: 'HIGH' } }),
        ]);


        // hey its show  in dashboard by department              
        let byDepartment = undefined;
        if (role === 'ADMIN') {
            const departments = await this.prisma.department.findMany({
                select: {
                    id: true,
                    name: true,
                },
                orderBy: {
                    name: 'asc',
                },
            });

            const departmentCounts = await this.prisma.request.groupBy({
                by: ['departmentId', 'status'],
                where: {
                    departmentId: {
                        not: null,
                    },
                },

                _count: {
                    _all: true,
                },
            });

            byDepartment = departments.map((department) => {
                const counts = departmentCounts.filter(
                    (item) => item.departmentId === department.id,
                );

                return {
                    department: department.name,
                    totalRequests: counts.reduce(
                        (total, item) => total + item._count._all,  0,
                    ),
                    
                    OPEN: counts.find((item) => item.status === 'OPEN')?._count._all ?? 0,
                    IN_PROGRESS: counts.find(
                        (item) => item.status === 'IN_PROGRESS',
                        )?._count._all ?? 0,
                        RESOLVED: counts.find(
                            (item) => item.status === 'RESOLVED',
                        )?._count._all ?? 0,
                    };
            });
        }
        

        // to show unassigned requests to admin to assign a department
        let unassignedRequests = undefined;
        if (role === 'ADMIN') {
            const unassignedCounts = await this.prisma.request.groupBy({
                by: ['status'],
                where: {
                    departmentId: null,
                },
                _count: {
                    _all: true,
                },
            });

            const getCount = (status: string) =>
                unassignedCounts.find(
                    (item) => item.status === status,
                )?._count._all ?? 0;

            unassignedRequests = {
                totalRequests: unassignedCounts.reduce(
                    (total, item) => total + item._count._all,
                    0,
                ),
                OPEN: getCount('OPEN'),
                IN_PROGRESS: getCount('IN_PROGRESS'),
                RESOLVED: getCount('RESOLVED'),
            };
        }


        // to shoow the reamining requests to resolve which are pending
        let departmentWorkload = undefined;
        if (role === 'ADMIN' && byDepartment !== undefined) {
            departmentWorkload = byDepartment
                .map((department) => ({
                    department: department.department,
                    openRequests: department.OPEN,
                    inProgressRequests: department.IN_PROGRESS,
                    pendingRequests:
                        department.OPEN + department.IN_PROGRESS,
                }))
                .sort(
                    (a, b) => b.pendingRequests - a.pendingRequests,
                );
            }


    // to showo the requests which did not redolve before deadlines
    let overdueRequests = undefined;
    let overdueByPriority = undefined;
    let overdueByDepartment = undefined;

    if (role === 'ADMIN') {
            const now = new Date();

        const overdueWhere = {
            dueDate: { lt: now },
            status: { not: 'RESOLVED' },
        };

        const [
            totalOverdue,
            highOverdue,
            mediumOverdue,
            lowOverdue,
            departmentOverdue,
        ] = await Promise.all([
            this.prisma.request.count({ where: overdueWhere }),
            this.prisma.request.count({
                where: { ...overdueWhere, priority: 'HIGH' },
            }),
            
            this.prisma.request.count({
                where: { ...overdueWhere, priority: 'MEDIUM' },
            }),
        
            this.prisma.request.count({
                where: { ...overdueWhere, priority: 'LOW' },
            }),
        
            this.prisma.request.groupBy({
                by: ['departmentId'],
                where: overdueWhere,
                    _count: { _all: true },
            }),
        ]);

        overdueRequests = totalOverdue;

        overdueByPriority = {
            HIGH: highOverdue,
            MEDIUM: mediumOverdue,
            LOW: lowOverdue,
        };

        overdueByDepartment = departmentOverdue.map((item) => ({
            departmentId: item.departmentId,
            overdueRequests: item._count._all,
        }));
    }

        return {
            totalRequests,
            byStatus: {
                OPEN: openRequests,
                IN_PROGRESS: inProgressRequests,
                RESOLVED: resolvedRequests,
            },

            byPriority: {
                LOW: lowPriority,
                MEDIUM: mediumPriority,
                HIGH: highPriority,
            },

            ...(byDepartment !== undefined && { byDepartment }),
            ...(unassignedRequests !== undefined && {unassignedRequests,}),
            ...(departmentWorkload !== undefined && { departmentWorkload }),
            ...(overdueRequests !== undefined && { overdueRequests }),
            ...(overdueByPriority !== undefined && { overdueByPriority }),
            ...(overdueByDepartment !== undefined && { overdueByDepartment }),
        };
    }

    // Add the new method here
    async getActivity(userId: string, role: string, range: string) {
        if (!['7d', '30d', '3m'].includes(range)) {
            throw new BadRequestException('Invalid activity range');
        }

        const endDate = new Date();
        endDate.setUTCHours(23, 59, 59, 999);

        const startDate = new Date();
        startDate.setUTCHours(0, 0, 0, 0);

        if (range === '7d') {
            startDate.setUTCDate(startDate.getUTCDate() - 6);
        } else if (range === '30d') {
            startDate.setUTCDate(startDate.getUTCDate() - 29);
        } else if (range === '3m') {
            startDate.setUTCMonth(startDate.getUTCMonth() - 3);
        }

        // We'll add Prisma queries here next.

        const requestWhere = {
            createdAt: {
                gte: startDate,
                lte: endDate,
            },
            ...(role !== 'ADMIN' && { createdById: userId }),
        };

        const historyWhere = {
            newStatus: 'RESOLVED',
            createdAt: {
                gte: startDate,
                lte: endDate,
            },
            ...(role !== 'ADMIN' && {
                request: {
                    createdById: userId,
                },
            }),
        };

        const [createdRequests, resolvedRequests] = await Promise.all([
            this.prisma.request.findMany({
                where: requestWhere,
                select: {
                    createdAt: true,
                },
            }),

            this.prisma.requestStatusHistory.findMany({
                where: historyWhere,
                select: {
                   createdAt: true,
                },
            }),
        ]);

        // Count requests created on each date
        const createdByDate = new Map<string, number>();
        
        createdRequests.forEach((request) => {
            const date = request.createdAt.toISOString().slice(0, 10);

            createdByDate.set(
                date,
                (createdByDate.get(date) ?? 0) + 1,
            );
        });

        // Count requests resolved on each date
        const resolvedByDate = new Map<string, number>();

        resolvedRequests.forEach((history) => {
            const date = history.createdAt.toISOString().slice(0, 10);
                resolvedByDate.set(
                    date,
                    (resolvedByDate.get(date) ?? 0) + 1,
                );
        });

        const activity = [];
        const currentDate = new Date(startDate);
        
        while (currentDate <= endDate) {
            const date = currentDate.toISOString().slice(0, 10);
            
            activity.push({
                date,
                created: createdByDate.get(date) ?? 0,
                resolved: resolvedByDate.get(date) ?? 0,
            });
            currentDate.setUTCDate(currentDate.getUTCDate() + 1);
        }

        return {
            range,
            data: activity,
        };
    }
    
}

