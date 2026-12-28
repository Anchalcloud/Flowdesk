import { Controller, Get, UseGuards, Req , Query} from '@nestjs/common';
import { DashboardService } from './dashboard.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { ApiTags } from '@nestjs/swagger';
import { ApiBearerAuth, ApiOperation, ApiResponse , ApiOkResponse} from '@nestjs/swagger';
import { DashboardSummaryResponseDto } from './dto/dashboard-summary-response.dto.js';

@ApiTags('Dashboard')
@Controller('dashboard')
@UseGuards(JwtAuthGuard)
export class DashboardController {
    constructor(private readonly dashboardService: DashboardService) {}


    @ApiBearerAuth()
    @ApiOperation({ summary: 'Get dashboard summary for the logged-in user' })
    @ApiResponse({ status: 200, description: 'Dashboard summary retrieved successfully' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    @ApiOkResponse(
        {description: 'Dashboard summary retrieved successfully',
            type: DashboardSummaryResponseDto,
        })
    @Get('summary')
    getSummary(@Req() request: { user: { sub: string; role: string } }) {
        return this.dashboardService.getSummary(
            request.user.sub,
            request.user.role,
        );
    }

    @Get('activity')
    getActivity(
       @Req() request: { user: { sub: string; role: string } },
       @Query('range') range: string = '7d',
    ) {
        return this.dashboardService.getActivity(
            request.user.sub,
            request.user.role,
            range,
        );
    }
}