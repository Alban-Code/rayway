import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import {
  MAX_FILTER_VALUES,
  MAX_PAGE,
  MAX_SEARCH,
} from '../../common/limits.js';
import { Color } from '../../generated/prisma/enums.js';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class DeckQueryDto {
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(MAX_FILTER_VALUES)
  @IsEnum(Color, { each: true })
  @Transform(({ value }: { value: unknown }) => [value].flat())
  @ApiPropertyOptional({ enum: Color, isArray: true, example: ['Red', 'Blue'] })
  colors?: Color[];

  @IsOptional()
  @IsString()
  @MaxLength(MAX_SEARCH)
  @ApiPropertyOptional({
    description: 'Recherche sur le nom du deck ou du Leader',
  })
  q?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(MAX_PAGE)
  @ApiPropertyOptional({ minimum: 1, maximum: MAX_PAGE, default: 1 })
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  @ApiPropertyOptional({ minimum: 1, maximum: 100, default: 20 })
  limit?: number = 20;
}
