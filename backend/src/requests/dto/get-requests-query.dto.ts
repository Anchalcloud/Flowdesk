
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class GetRequestsQueryDto {

  @ApiPropertyOptional({ enum: ['OPEN', 'IN_PROGRESS', 'RESOLVED'], example: 'OPEN' })
  @IsOptional()
  @IsIn(['OPEN', 'IN_PROGRESS', 'RESOLVED'])
  status?: string;


  @ApiPropertyOptional({ description: 'Search by request title or description', example: 'laptop' })
  @IsOptional()
  @IsString()
  search?: string;


  @ApiPropertyOptional({ enum: ['HIGH', 'MEDIUM', 'LOW'], example: 'HIGH' })
  @IsOptional()
  @IsIn(['HIGH', 'MEDIUM', 'LOW'])
  priority?: string;


  @ApiPropertyOptional({ enum: ['createdAt', 'priority'], example: 'createdAt' })
  @IsOptional()
  @IsIn(['createdAt', 'priority'])
  sortBy?: string;


  @ApiPropertyOptional({ enum: ['asc', 'desc'], example: 'desc' })
  @IsOptional()
  @IsIn(['asc', 'desc'])
  order?: string;


  @ApiPropertyOptional({ minimum: 1, example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;


  @ApiPropertyOptional({ minimum: 1, maximum: 100, example: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;


  @ApiPropertyOptional({ description: 'Filter requests by department ID', example: 'dept123' })
  @IsOptional()
  @IsString()
  departmentId?: string;
}
