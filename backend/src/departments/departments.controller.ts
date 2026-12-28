
import { Body, Controller, Post, UseGuards, Req , Get} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { DepartmentsService } from './departments.service.js';
import { CreateDepartmentDto } from './dto/create-department.dto.js';
import { ApiTags } from '@nestjs/swagger';
import { ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ApiOkResponse } from '@nestjs/swagger';
import { DepartmentResponseDto } from './dto/department-response.dto.js';


@ApiTags('Departments')
@Controller('departments')
export class DepartmentsController {
    constructor(
        private readonly departmentsService: DepartmentsService,
    ) {}

    @UseGuards(JwtAuthGuard)
    @Post()
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Create a new department' })
    @ApiResponse({ status: 201, description: 'Department created successfully' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    @ApiResponse({ status: 403, description: 'Forbidden' })
    createDepartment(
        @Body() dto: CreateDepartmentDto,
        @Req() request: { user: { sub: string; role: string } },
    ) {
        return this.departmentsService.create(
            dto,
            request.user.role,
        );
    }

    @UseGuards(JwtAuthGuard)
    @Get()
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Get all departments' })
    @ApiResponse({ status: 200, description: 'Departments retrieved successfully' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    @ApiResponse({ status: 403, description: 'Forbidden' })
    @ApiOkResponse({
        description: 'Departments retrieved successfully',
        type: DepartmentResponseDto,
        isArray: true,
    })
    async findAll(
        @Req() request: { user: { sub: string; role: string } },
    ) {
        return this.departmentsService.findAll(request.user.role);
    }
}
