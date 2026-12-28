import { IsNotEmpty, IsString, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AssignDepartmentDto {
  @ApiProperty({
    description: 'ID of the department to assign the request to',
    example: 'dept123',
  })
  @IsString()
  @IsNotEmpty()
  departmentId!: string;

  @ApiPropertyOptional({
    description: 'Reason for assigning the department',
    example: 'This issue requires technical support.',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  reason?: string;
}