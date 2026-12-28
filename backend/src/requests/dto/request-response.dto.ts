import { ApiProperty } from '@nestjs/swagger';
import { Priority } from '../enums/priority.enum.js';

export class RequestResponseDto {
  @ApiProperty({ example: 'clx123abc456' })
  id: string;

  @ApiProperty({ example: 'Laptop not working' })
  title: string;

  @ApiProperty({ example: 'My laptop does not turn on.' })
  description: string;

  @ApiProperty({ enum: Priority, example: Priority.HIGH })
  priority: Priority;

  @ApiProperty({ example: 'OPEN' })
  status: string;

  @ApiProperty({ example: 'user123' })
  createdById: string;

  @ApiProperty({ example: '2026-11-03T10:30:00.000Z' })
  dueDate: Date;

  @ApiProperty({ example: '2026-11-02T10:30:00.000Z' })
  createdAt: Date;
}