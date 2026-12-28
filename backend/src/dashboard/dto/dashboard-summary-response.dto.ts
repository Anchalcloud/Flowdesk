import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class DashboardSummaryResponseDto {
  @ApiProperty({ example: 25 })
  totalRequests: number;

  @ApiProperty({
    example: {
      OPEN: 10,
      IN_PROGRESS: 8,
      RESOLVED: 7,
    },
  })
  byStatus: {
    OPEN: number;
    IN_PROGRESS: number;
    RESOLVED: number;
  };

  @ApiProperty({
    example: {
      LOW: 5,
      MEDIUM: 12,
      HIGH: 8,
    },
  })
  byPriority: {
    LOW: number;
    MEDIUM: number;
    HIGH: number;
  };

  @ApiPropertyOptional({
    type: 'array',
    example: [
      {
        department: 'IT Support',
        totalRequests: 10,
        OPEN: 4,
        IN_PROGRESS: 3,
        RESOLVED: 3,
      },
    ],
  })
  byDepartment?: object[];

  @ApiPropertyOptional({
    example: {
      totalRequests: 5,
      OPEN: 2,
      IN_PROGRESS: 2,
      RESOLVED: 1,
    },
  })
  unassignedRequests?: {
    totalRequests: number;
    OPEN: number;
    IN_PROGRESS: number;
    RESOLVED: number;
  };

  @ApiPropertyOptional({
    example: [
      {
        department: 'IT Support',
        openRequests: 4,
        inProgressRequests: 3,
        pendingRequests: 7,
      },
    ],
  })
  departmentWorkload?: object[];

  @ApiPropertyOptional({ example: 6 })
  overdueRequests?: number;

  @ApiPropertyOptional({
    example: {
      HIGH: 3,
      MEDIUM: 2,
      LOW: 1,
    },
  })
  overdueByPriority?: {
    HIGH: number;
    MEDIUM: number;
    LOW: number;
  };

  @ApiPropertyOptional({
    example: [
      {
        departmentId: 'dept123',
        overdueRequests: 2,
      },
    ],
  })
  overdueByDepartment?: object[];
}