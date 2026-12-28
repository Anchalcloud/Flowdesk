import { IsEnum, IsOptional, IsString } from 'class-validator';
import { RequestStatus } from '../enums/request-status.enum.js';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateRequestStatusDto {
  @ApiProperty({
    description: 'The new status of the request',
    enum: RequestStatus,
    example: RequestStatus.IN_PROGRESS,
  })
  @IsEnum(RequestStatus)
  status: RequestStatus;

  @ApiPropertyOptional({
    description: 'Reason for changing the status',
    example: 'The issue is being investigated.',
  })
  @IsOptional()
  @IsString()
  reason?: string;
}