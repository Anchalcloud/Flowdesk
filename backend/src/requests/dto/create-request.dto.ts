import { IsEnum, IsNotEmpty, IsString, Matches } from 'class-validator';
import { Priority } from '../enums/priority.enum.js';
import { ApiProperty } from '@nestjs/swagger';

export class CreateRequestDto {
  @ApiProperty({
    description: 'Title of the request',
    example: 'Laptop not working',
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/\S/)
  title: string;

  @ApiProperty({
    description: 'Detailed description of the issue',
    example: 'My laptop does not turn on.',
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/\S/)
  description: string;

  @ApiProperty({
    description: 'Priority level of the request',
    enum: Priority,
    example: Priority.HIGH,
  })
  @IsEnum(Priority)
  priority: Priority;
}