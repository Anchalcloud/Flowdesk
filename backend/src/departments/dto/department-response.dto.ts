import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class DepartmentResponseDto {
  @ApiProperty({ example: 'clx123abc456' })
  id: string;

  @ApiProperty({ example: 'IT Support' })
  name: string;

  @ApiPropertyOptional({
    example: 'Handles technical support and IT-related issues.',
    nullable: true,
  })
  description: string | null;

  @ApiProperty({ example: true })
  isActive: boolean;

  @ApiProperty({ example: '2026-11-02T10:30:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2026-11-02T10:30:00.000Z' })
  updatedAt: Date;
}



