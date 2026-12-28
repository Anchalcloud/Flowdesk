import { Injectable , NotFoundException,  ForbiddenException, 
        ConflictException, BadRequestException} from '@nestjs/common';
import { CreateRequestDto } from './dto/create-request.dto.js';
import { UpdateRequestDto } from './dto/update-requests.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { PrismaClient } from '../../generated/prisma/client.js';
import { UpdateRequestStatusDto } from './dto/update-requests-status.dto.js';


@Injectable()
export class RequestsService {
    constructor(
        private readonly prisma: PrismaService,
    ) {}

    
    // to get requests as user or admin to see all requests
    async getRequests( status:string | undefined, 
        search: string | undefined, 
        priority: string | undefined,
        sortBy : string | undefined, 
        order:string | undefined, 
        page:string | undefined,
        limit:string | undefined, 
        departmentId: string | undefined,
        userId: string, 
        role: string, ) {

        const sortField = sortBy ?? 'createdAt';
        const sortOrder = order ?? 'desc';
        const currentPage = Math.max(1, Number(page) || 1);
        const pageSize = Math.max(1, Number(limit) || 10);

        const skip = (currentPage - 1) * pageSize;
        const take = pageSize;

        const where = {

                ...(departmentId !== undefined && { departmentId }),
                ...(status !== undefined && { status }),
                ...(priority !== undefined && { priority }),
                ...(search && {
                    OR: [
                            { title: { contains: search, mode: 'insensitive' as const } },

                            {
                                description: {
                                    contains: search,
                                    mode: 'insensitive' as const,
                                },
                            },
                        ],
                    }),
                
                    ...(role !== 'ADMIN' && { createdById: userId }),
        };

        const [data, totalRecords] = await Promise.all([
            this.prisma.request.findMany({
                where,
                    orderBy: {
                        [sortField]: sortOrder,
                    },
                    
                    skip,
                    take,
            }),
            
            this.prisma.request.count({
                where,
            }),
        ]);

        const totalPages = Math.ceil(totalRecords / pageSize);

        return {
            data,
            meta: {
                page: currentPage,
                limit: pageSize,
                totalRecords,
                totalPages,
            },
        };
        console.log("Current Page:", currentPage);
    }
        
    // to get requests by ID
    async getRequestsById(id: string, userId: string, role: string) {
            const request = await this.prisma.request.findUnique({
                where: { id },
            });

            if (!request) {
                throw new NotFoundException('Request not found');
            }

            if (role !== 'ADMIN' && request.createdById !== userId) {
                throw new ForbiddenException('You cannot access this request');
            }

           return request;
    }

    //for requests history status
    async getRequestHistory(
        requestId: string,
        userId: string,
        role: string,
    ) {
            const request = await this.prisma.request.findUnique({
                where: { id: requestId },
            });

            if (!request) {
                throw new NotFoundException('Request not found');
            }

            if (role !== 'ADMIN' && request.createdById !== userId) {
                throw new ForbiddenException(
                    'You cannot access this request history',
                );
            }

            return this.prisma.requestStatusHistory.findMany({
                where: { requestId },
                orderBy: { createdAt: 'asc' },
                include: {
                    changedBy: {
                        select: {
                            id: true,
                            name: true,
                            role: true,
                        },
                    },
                },
            });
        }


    //to  edited requests history
    async getRequestEditHistory(
        requestId: string,
        userId: string,
        role: string,
    )  {    
            const request = await this.prisma.request.findUnique({
                where: { id: requestId },
            });

            if (!request) {
                throw new NotFoundException('Request not found');
            }

            if (role !== 'ADMIN' && request.createdById !== userId) {
                throw new ForbiddenException(
                    'You cannot view this request history',
                );
            }
            
            return this.prisma.requestEditHistory.findMany({
                where: { requestId },
                orderBy: { createdAt: 'asc' },
                include: {
                    changedBy: {
                        select: {
                           id: true,
                           name: true,
                           role: true,
                        },
                    },
                },
            });
    
       }


    // to update the message details
    async updateRequest(  id: string,  updateRequestDto: UpdateRequestDto,  userId: string,
        role: string,) 
        {
        const request = await this.prisma.request.findUnique({
              where: { id },
        });
                    
        if (!request) {
              throw new NotFoundException('Request not found');
        }

        if (role !== 'ADMIN' && request.createdById !== userId) {
              throw new ForbiddenException('You cannot update this request');
        }

        if (request.status !== 'OPEN') {
              throw new ForbiddenException('Only OPEN requests can be updated');
        }

        
        const editableFields = ['title', 'description', 'priority'] as const;
        
        const changes = editableFields.flatMap((fieldName) => {
            const newValue = updateRequestDto[fieldName];
            const oldValue = request[fieldName];

            if (newValue === undefined || newValue === oldValue) {
                return [];
            }

            return [{
                fieldName,
                oldValue: String(oldValue),
                newValue: String(newValue),
                requestId: id,
                changedById: userId,
            }];
        });

        return this.prisma.$transaction(async (tx) => {
            const updatedRequest = await tx.request.update({
                   where: { id },
                   data: updateRequestDto,
            });

            if (changes.length > 0) {
                await tx.requestEditHistory.createMany({
                    data: changes,
                });
            }

            return updatedRequest;
        });

    }

    //update status requests
    async updateRequestStatus( 
        id: string,  
        updateRequestStatusDto: UpdateRequestStatusDto,
        userId: string,
        role: string,
    )  {    
            console.log('Role received by status service:', role);
            
            if (role !== 'ADMIN') {
              throw new ForbiddenException('Only admins can change request status');
            }
           return this.prisma.$transaction(async (tx) => {

            const request = await tx.request.findUnique({
               where: { id },
            });

            if (!request) {
               throw new NotFoundException('Request not found');
            }

            const allowedTransitions: Record<string, string[]> = {
                OPEN: ['IN_PROGRESS'],
                IN_PROGRESS: ['RESOLVED'],
                RESOLVED: ['OPEN'],
            };

            const allowedNextStatuses = allowedTransitions[request.status] ?? [];

            if (!allowedNextStatuses.includes(updateRequestStatusDto.status)) {
                throw new ForbiddenException(
                  `Cannot change status from ${request.status} to ${updateRequestStatusDto.status}`,
                );
            }

            if (
                request.status === 'RESOLVED' && updateRequestStatusDto.status === 'OPEN' &&
                    !updateRequestStatusDto.reason?.trim()
                ) {
                        throw new ForbiddenException(
                            'A valid reason is required to reopen a resolved request',
                        );
                  }

                const result = await tx.request.updateMany({
                    where: {
                        id,
                        status: request.status,
                    },
                    
                    data: {
                        status: updateRequestStatusDto.status,
                    },
                });

                if (result.count === 0) {
                    throw new ConflictException(
                        'The request status has changed. Please refresh and try again.',
                    );
                }

                await tx.requestStatusHistory.create({
                    data: {
                        oldStatus: request.status,
                        newStatus: updateRequestStatusDto.status,
                        reason: updateRequestStatusDto.reason,
                        requestId: request.id,
                        changedById: userId,
                    },
                });

                if (request.createdById !== userId) {
                    await tx.notification.create({
                        data: {
                            type: 'STATUS_CHANGED',

                            message:
                                updateRequestStatusDto.status === 'RESOLVED'
                                    ? `Your request "${request.title}" has been resolved.`
                                    : updateRequestStatusDto.status === 'OPEN'
                                        ? `Your request "${request.title}" has been reopened.`
                                        : `The status of your request "${request.title}" changed to ${updateRequestStatusDto.status}.`,

                            recipientId: request.createdById,
                            actorId: userId,
                            requestId: request.id,
                        },
                    });
                }

                return tx.request.findUniqueOrThrow({
                  where: { id },
                });
           });
    }

    //to  assign the department to the requests 
    async assignDepartment(
        requestId: string,
        departmentId: string,
        role: string,
        reason: string | undefined,
        changedById: string,
    ) {
        if (role !== 'ADMIN') {
            throw new ForbiddenException(
                'Only admins can assign departments',
            );
        }

        const request = await this.prisma.request.findUnique({
            where: { id: requestId },
        });

        if (!request) {
            throw new NotFoundException('Request not found');
        }

        const department = await this.prisma.department.findUnique({
            where: { id: departmentId },
        });

        if (!department) {
            throw new NotFoundException('Department not found');
        }

        if (!department.isActive) {
            throw new ForbiddenException(
                'Cannot assign a request to an inactive department',
            );
        }
        
        if (   request.departmentId &&
               request.departmentId !== departmentId &&
               !reason?.trim()) {
            throw new BadRequestException(
                'A reason is required when reassigning a department',
            );
        }

        console.log('Department ID received:', JSON.stringify(departmentId));

        const allDepartments = await this.prisma.department.findMany({
            select: {
                id: true,
                name: true,
            },
        });

        console.log('Departments in database:', allDepartments);

        return this.prisma.$transaction(async (tx) => {
            const updatedRequest = await tx.request.update({
                where: { id: requestId },
                data: { departmentId },
                include: { department: true },
            });

            await tx.departmentAssignmentHistory.create({
                data: {
                    requestId,
                    oldDepartmentId: request.departmentId,
                    newDepartmentId: departmentId,
                    changedById,
                    reason: reason?.trim() || null,
                },
            });


            // Notify the request creator only if the department changed.
            if (request.departmentId !== departmentId &&
                request.createdById !== changedById) {
                const isReassignment = request.departmentId !== null;

                await tx.notification.create({
                    data: {
                        type: isReassignment
                            ? 'DEPARTMENT_REASSIGNED'
                            : 'DEPARTMENT_ASSIGNED',
                        message: isReassignment
                            ? `The department handling your request "${request.title}" has changed to ${department.name}.`
                            : `Your request "${request.title}" has been assigned to the ${department.name} department.`,
                        recipientId: request.createdById,
                        actorId: changedById,
                        requestId: request.id,
                    },
                });
            }

            return updatedRequest;
        });

    }

    //to return the history of assigning department 
    async getDepartmentAssignmentHistory(
        requestId: string,
        userId: string,
        role: string,
    ) {
        const request = await this.prisma.request.findUnique({
            where: { id: requestId },
        });

        if (!request) {
            throw new NotFoundException('Request not found');
        }

        if (role !== 'ADMIN' && request.createdById !== userId) {
            throw new ForbiddenException(
                'You are not allowed to view this request history',
            );
        }

        return this.prisma.departmentAssignmentHistory.findMany({
            where: { requestId },
            include: {
                oldDepartment: true,
                newDepartment: true,
                changedBy: {
                    select: {
                        id: true,
                        name: true,
                        role: true,
                    },
                },
            },
                orderBy: {
                    createdAt: 'asc',
                },
            });
    }

    //to show the overdue request which crosses the deadline date 
    async getOverdueRequests(
        userId: string,
        role: string,
        page: string | undefined,
        limit: string | undefined,
    ) {
        const currentPage = Math.max(1, Number(page) || 1);
        const pageSize = Math.min(100, Math.max(1, Number(limit) || 10));

        const where = {
            dueDate: { lt: new Date() },
            status: { not: 'RESOLVED' },
            ...(role !== 'ADMIN' && { createdById: userId }),
        };

        const [data, totalRecords] = await Promise.all([
            this.prisma.request.findMany({
                where,
                include: {
                    department: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                },
      
                orderBy: {
                    dueDate: 'asc',
                },
                skip: (currentPage - 1) * pageSize,
                take: pageSize,
            }),

            this.prisma.request.count({ where }),
        ]);

        return {
            data,
            meta: {
                page: currentPage,
                limit: pageSize,
                totalRecords,
                totalPages: Math.ceil(totalRecords / pageSize),
            },
        };
    }

    //add comments 
    async addComment(
        requestId: string,
        userId: string,
        role: string,
        message: string,
    ) {
        const request = await this.prisma.request.findUnique({
            where: { id: requestId },
            select: {
                id: true,
                title: true,
                createdById: true,
            },
        });

        if (!request) {
            throw new NotFoundException('Request not found');
        }

        if (role !== 'ADMIN' && request.createdById !== userId) {
            throw new ForbiddenException( 'You are not allowed to comment on this request', );
        }

        return this.prisma.$transaction(async (tx) => {
            const comment = await tx.comment.create({
                data: {
                    message: message.trim(),
                    requestId,
                    userId,
                },
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            role: true,
                        },
                    },
                },
            });

            // Notify the request creator only when someone else comments.
            if (userId !== request.createdById) {
    // Admin commented: notify the request owner.
    await tx.notification.create({
        data: {
            type: 'COMMENT_ADDED',
            message: `A new comment was added to your request "${request.title}".`,
            recipientId: request.createdById,
            actorId: userId,
            requestId: request.id,
        },
    });
} else {
    // Employee commented: notify all admins.
    const admins = await tx.user.findMany({
        where: {
            role: 'ADMIN',
            id: { not: userId },
        },
        select: {
            id: true,
        },
    });

    if (admins.length > 0) {
        await tx.notification.createMany({
            data: admins.map((admin) => ({
                type: 'COMMENT_ADDED',
                message: `A new comment was added to the request "${request.title}".`,
                recipientId: admin.id,
                actorId: userId,
                requestId: request.id,
            })),
        });
    }
}

        return comment;
    });
}


    // get the comments 
    async getComments(
        requestId: string,
        userId: string,
        role: string,
    ) {
        const request = await this.prisma.request.findUnique({
            where: { id: requestId },
            select: {
                id: true,
                createdById: true,
            },
        });

        if (!request) {
            throw new NotFoundException('Request not found');
        }

        if (role !== 'ADMIN' && request.createdById !== userId) {
            throw new ForbiddenException(
               'You are not allowed to view comments on this request',
            );
        }

        return this.prisma.comment.findMany({
            where: { requestId },
            orderBy: { createdAt: 'asc' },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        role: true,
                    },
                },
            },
        });
    }


    async createRequest(createRequestDto: CreateRequestDto, createdById: string , idempotencyKey: string, ) {

        if (!idempotencyKey?.trim()) {
            throw new BadRequestException('Idempotency-Key header is required');
        }
        const normalizedKey = idempotencyKey.trim();

        const existingRequest = await this.prisma.request.findUnique({
            where: {
                createdById_idempotencyKey: {
                    createdById,
                    idempotencyKey: normalizedKey,
                },
            },
        });

        if (existingRequest) {
            const isSamePayload =
            existingRequest.title === createRequestDto.title.trim() &&
            existingRequest.description === createRequestDto.description.trim() &&existingRequest.priority === createRequestDto.priority;
            
            if (!isSamePayload) {
                throw new ConflictException(
                    'This idempotency key was already used with different request data',
                );
            }
            
            return existingRequest;
        }

        const title = createRequestDto.title.trim();
        const description = createRequestDto.description.trim();
        
        const duplicateRequest = await this.prisma.request.findFirst({
            where: {
                createdById,
                title,
                description,
            },
        });

        if (duplicateRequest) {
            throw new ConflictException( 'You have already submitted this request.',);
        }


        const deadlineDays = {
           HIGH: 1,
           MEDIUM: 3,
           LOW: 7,
        };

        const days = deadlineDays[ createRequestDto.priority as keyof typeof deadlineDays ];

        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + days);
        
        try {
            return await this.prisma.request.create({
                data: {
                    title,
                    description,
                    priority: createRequestDto.priority,
                    createdById,
                    dueDate,
                    idempotencyKey: normalizedKey,
                },
            });
        } catch (error) {
            if (
                typeof error === 'object' && error !== null &&  
                'code' in error &&  error.code === 'P2002'

            ) {
                const duplicateRequest = await this.prisma.request.findUnique({
                    where: {
                        createdById_idempotencyKey: {
                            createdById,
                            idempotencyKey: normalizedKey,
                        },
                    },
                });

                // ADD THE NULL CHECK HERE
                if (!duplicateRequest) {
                    throw error;
                }

                const isSamePayload = duplicateRequest.title === title &&
                   duplicateRequest.description === description && duplicateRequest.priority === createRequestDto.priority;

                if (!isSamePayload) {
                    throw new ConflictException(
                        'This idempotency key was already used with different request data',
                    );
                }

                return duplicateRequest;
            } 
            throw error;  
        }
    }
}

