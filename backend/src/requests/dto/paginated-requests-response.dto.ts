import { ApiProperty } from '@nestjs/swagger';
import { RequestResponseDto } from './request-response.dto.js';

export class PaginationMetaDto {
  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 10 })
  limit: number;

  @ApiProperty({ example: 25 })
  totalRecords: number;

  @ApiProperty({ example: 3 })
  totalPages: number;
}

export class PaginatedRequestsResponseDto {
  @ApiProperty({
    type: [RequestResponseDto],
  })
  data: RequestResponseDto[];

  @ApiProperty({
    type: PaginationMetaDto,
  })
  meta: PaginationMetaDto;
}