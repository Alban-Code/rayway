import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import {
  MAX_DECK_DESCRIPTION,
  MAX_DECK_LINES,
  MAX_DECK_NAME,
} from '../../common/limits.js';

class DeckLeaderInputDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'OP01-001' })
  variantCode!: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'en' })
  languageCode!: string;
}

class DeckCardInputDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'OP01-016_p1' })
  variantCode!: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'en' })
  languageCode!: string;

  @IsInt()
  @Min(1)
  @Max(4)
  @ApiProperty({ minimum: 1, maximum: 4, example: 4 })
  quantity!: number;
}

export class CreateDeckDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(MAX_DECK_NAME)
  @ApiProperty({ example: 'Red Luffy Aggro', maxLength: MAX_DECK_NAME })
  name!: string;

  @IsOptional()
  @IsString()
  @MaxLength(MAX_DECK_DESCRIPTION)
  @ApiPropertyOptional({ maxLength: MAX_DECK_DESCRIPTION })
  description?: string;

  @IsOptional()
  @IsBoolean()
  @ApiPropertyOptional({ default: false })
  isPublic?: boolean;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'en', description: 'Langue du deck' })
  languageCode!: string;

  @ValidateNested()
  @Type(() => DeckLeaderInputDto)
  @ApiProperty({ type: DeckLeaderInputDto })
  leader!: DeckLeaderInputDto;

  @IsArray()
  @ArrayMaxSize(MAX_DECK_LINES)
  @ValidateNested({ each: true })
  @Type(() => DeckCardInputDto)
  @ApiProperty({ type: [DeckCardInputDto] })
  cards!: DeckCardInputDto[];
}
