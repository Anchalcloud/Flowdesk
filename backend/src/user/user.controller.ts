import { Controller , Get, Param,  Patch, Body, Req,} from '@nestjs/common';
import { UserService } from './user.service.js';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { ApiTags } from '@nestjs/swagger';
import { ApiBearerAuth, ApiOperation, ApiResponse ,ApiBody} from '@nestjs/swagger';
import { ApiOkResponse } from '@nestjs/swagger';
import { UserResponseDto } from './dto/user-response.dto.js';
import { UserDetailResponseDto } from './dto/user-detail-response.dto.js';
import { getSchemaPath } from '@nestjs/swagger';


@ApiTags('Users')
@Controller('user')
export class UserController {

    constructor(private readonly userService: UserService) {}
    
    // to get the users
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('ADMIN')
    @Get()
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Get all users (Admin only)' })
    @ApiResponse({ status: 200, description: 'Users retrieved successfully' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    @ApiResponse({ status: 403, description: 'Forbidden' })
    @ApiOkResponse({
        description: 'Users retrieved successfully',
        type: UserResponseDto,
        isArray: true,
    })

    getAllUsers() {
        return this.userService.getAllUsers();
    }

    //to get users with ID 
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Get(':id')
    @Roles('ADMIN')
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Get a user by ID (Admin only)' })
    @ApiResponse({ status: 200, description: 'User retrieved successfully' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    @ApiResponse({ status: 403, description: 'Forbidden' })
    @ApiResponse({ status: 404, description: 'User not found' })
    @ApiOkResponse({
        description: 'User details and request statistics retrieved successfully',
        type: UserDetailResponseDto,
    })
    getUserById(
        @Param('id') id: string) {
        return this.userService.getUserById(id);
    }

    // Change employee role
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('ADMIN')
    @Patch(':id/role')
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Change user role (Admin only)' })
    @ApiResponse({ status: 200, description: 'User role updated successfully' })
    @ApiResponse({ status: 400, description: 'Invalid role' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    @ApiResponse({ status: 403, description: 'Forbidden' })
    @ApiResponse({ status: 404, description: 'User not found' })
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                role: {
                    type: 'string',
                    enum: ['ADMIN', 'EMPLOYEE'],
                    example: 'EMPLOYEE',
                },
            },
            required: ['role'],
        },
    })
    @ApiOkResponse({
        description: 'User role updated successfully',
        type: UserResponseDto,
    })
    changeUserRole(
        @Param('id') targetId: string,
        @Body('role') newRole: string,
        @Req() req: { user: { sub: string } },
    ) {
        return this.userService.changeUserRole(
            req.user.sub,
            targetId,
            newRole,
        );
    }

    // to active or deactive account
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('ADMIN')
    @Patch(':id/status')
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Update user account status (Admin only)' })
    @ApiResponse({ status: 200, description: 'Account status updated successfully' })
    @ApiResponse({ status: 400, description: 'Invalid account status' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    @ApiResponse({ status: 403, description: 'Forbidden' })
    @ApiResponse({ status: 404, description: 'User not found' })
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                    isActive: {
                        type: 'boolean',
                        example: true,
                    },
            },
            required: ['isActive'],
        },
    })
    @ApiOkResponse({
        description: 'Account status updated successfully',
        schema: {
            allOf: [
                { $ref: getSchemaPath(UserResponseDto) },
                {
                    type: 'object',
                    properties: {
                        isActive: {
                            type: 'boolean',
                            example: true,
                        },
                    },
                },
            ],
        },
    })
    updateActive(
        @Param('id') targetId: string,
        @Body('isActive') isActive: boolean,
        @Req() req: { user: { sub: string } },
    ) {
        return this.userService.updateActive(
            req.user.sub,
            targetId,
            isActive,
        );
    }
}
