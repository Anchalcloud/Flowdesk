import { ApiProperty } from '@nestjs/swagger';

export class RequestStatusHistoryResponseDto {
  @ApiProperty({ example: 'history123' })
  id: string;

  @ApiProperty({ example: 'OPEN' })
  oldStatus: string;

  @ApiProperty({ example: 'IN_PROGRESS' })
  newStatus: string;

  @ApiProperty({ example: 'The issue is being investigated.' })
  reason: string | null;

  @ApiProperty({ example: 'clx123abc456' })
  requestId: string;

  @ApiProperty({ example: 'user123' })
  changedById: string;

  @ApiProperty({ example: '2026-11-02T10:30:00.000Z' })
  createdAt: Date;

  @ApiProperty({
    example: {
      id: 'user123',
      name: 'Anchal',
      role: 'ADMIN',
    },
  })
  changedBy: {
    id: string;
    name: string;
    role: string;
  };
}