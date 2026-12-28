import { ApiProperty } from '@nestjs/swagger';
import { UserResponseDto } from './user-response.dto.js';

export class UserDetailResponseDto extends UserResponseDto {
  @ApiProperty({
    example: {
      OPEN: 2,
      IN_PROGRESS: 1,
      RESOLVED: 5,
    },
  })
  requestStats: {
    OPEN: number;
    IN_PROGRESS: number;
    RESOLVED: number;
  };

  @ApiProperty({
    example: {
      requests: 8,
    },
  })
  _count: {
    requests: number;
  };
}