import { Injectable,ConflictException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateDepartmentDto } from './dto/create-department.dto.js';

    @Injectable()
    export class DepartmentsService {
        constructor(private readonly prisma: PrismaService) {}

        async create(dto: CreateDepartmentDto, role: string) {
            if (role !== 'ADMIN') {
                throw new ForbiddenException(
                    'Only admins can create departments',
                );
            }

             const existing = await this.prisma.department.findUnique({
                where: { name: dto.name },
            });

            if (existing) {
                throw new ConflictException('Department already exists');
            }

            return this.prisma.department.create({
                data: {
                    name: dto.name,
                    description: dto.description,
                },
            });
        
        }

        async findAll(role: string) {

            if (role !== 'ADMIN' && role !== 'EMPLOYEE') {
                throw new ForbiddenException('Access denied');
            }
            return this.prisma.department.findMany({
                orderBy: {
                    name: 'asc',
                },
            });
        }

    }



