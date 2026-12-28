import { ApiProperty } from '@nestjs/swagger';

export class UserResponseDto {
  @ApiProperty({ example: 'user123' })
  id: string;

  @ApiProperty({ example: 'Anchal' })
  name: string;

  @ApiProperty({ example: 'user@example.com' })
  email: string;

  @ApiProperty({ enum: ['ADMIN', 'EMPLOYEE'], example: 'EMPLOYEE' })
  role: string;

  @ApiProperty({ example: '2026-11-02T10:30:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2026-11-02T10:30:00.000Z' })
  updatedAt: Date;
}