import {
  IsOptional,
  IsEnum,
  IsInt,
  Min,
  Max,
  MaxLength,
  IsArray,
  IsString,
  Length,
  ArrayMaxSize,
  IsIn,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Attribute, Category, Color } from '../../generated/prisma/enums.js';
import { DEFAULT_LANG } from '../../common/constants.js';
import {
  MAX_CARD_NUMBER,
  MAX_FILTER_VALUES,
  MAX_PAGE,
  MAX_SEARCH,
} from '../../common/limits.js';

export const LEGALITIES = ['standard', 'extra', 'banned'] as const;

export class CardQueryDto {
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(MAX_FILTER_VALUES)
  @IsEnum(Color, { each: true })
  @Transform(({ value }: { value: unknown }) => [value].flat())
  @ApiPropertyOptional({ enum: Color, isArray: true, example: ['Red', 'Blue'] })
  colors?: Color[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(MAX_FILTER_VALUES)
  @IsEnum(Category, { each: true })
  @Transform(({ value }: { value: unknown }) => [value].flat())
  @ApiPropertyOptional({
    enum: Category,
    isArray: true,
    example: ['Character', 'Event'],
  })
  category?: Category[];

  @IsOptional()
  @IsEnum(Attribute)
  @ApiPropertyOptional({ enum: Attribute, example: 'Slash' })
  attribute?: Attribute;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(MAX_FILTER_VALUES)
  @IsString({ each: true })
  @Transform(({ value }: { value: unknown }) => [value].flat())
  @ApiPropertyOptional({
    type: String,
    isArray: true,
    example: ['drawer', 'searcher'],
  })
  tags?: string[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(MAX_FILTER_VALUES)
  @IsString({ each: true })
  @Transform(({ value }: { value: unknown }) => [value].flat())
  @ApiPropertyOptional({
    type: String,
    isArray: true,
    example: ['straw-hat-crew', 'animal'],
  })
  types?: string[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(MAX_FILTER_VALUES)
  @IsString({ each: true })
  @Transform(({ value }: { value: unknown }) => [value].flat())
  @ApiPropertyOptional({
    type: String,
    isArray: true,
    example: ['OP-01', 'PRB-01'],
    description:
      "Cartes sorties dans un de ces produits ; l'illustration du produit est servie en premier",
  })
  products?: string[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(50)
  @IsString({ each: true })
  @Transform(({ value }: { value: unknown }) => [value].flat())
  @ApiPropertyOptional({
    type: String,
    isArray: true,
    description: 'Noms de carte exacts (dans la langue demandée)',
  })
  names?: string[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(50)
  @IsString({ each: true })
  @Transform(({ value }: { value: unknown }) => [value].flat())
  @ApiPropertyOptional({
    type: String,
    isArray: true,
    description: 'Exclut les cartes dont le nom exact est dans cette liste',
  })
  excludeNames?: string[];

  @IsOptional()
  @IsString()
  @MaxLength(MAX_SEARCH)
  @ApiPropertyOptional({
    description: "Recherche full-text sur le nom et l'effet",
  })
  q?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(MAX_FILTER_VALUES)
  @IsInt({ each: true })
  @Min(0, { each: true })
  @Max(MAX_CARD_NUMBER, { each: true })
  @Transform(({ value }: { value: unknown }) => {
    const arr = Array.isArray(value) ? value : [value];
    return arr.map(Number);
  })
  @ApiPropertyOptional({ type: Number, isArray: true, example: [2, 4] })
  costs?: number[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(MAX_FILTER_VALUES)
  @IsInt({ each: true })
  @Min(0, { each: true })
  @Max(MAX_CARD_NUMBER, { each: true })
  @Transform(({ value }: { value: unknown }) => {
    const arr = Array.isArray(value) ? value : [value];
    return arr.map(Number);
  })
  @ApiPropertyOptional({ type: Number, isArray: true, example: [1000, 2000] })
  counters?: number[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(MAX_FILTER_VALUES)
  @IsInt({ each: true })
  @Min(0, { each: true })
  @Max(MAX_CARD_NUMBER, { each: true })
  @Transform(({ value }: { value: unknown }) => [value].flat().map(Number))
  @ApiPropertyOptional({ type: Number, isArray: true, example: [3, 4] })
  blocks?: number[];

  @IsOptional()
  @IsIn(LEGALITIES)
  @ApiPropertyOptional({
    enum: LEGALITIES,
    description: 'Légales en Standard, légales en Extra ou bannies',
  })
  legality?: (typeof LEGALITIES)[number];

  @IsOptional()
  @IsString()
  @Length(2, 5)
  @ApiPropertyOptional({ default: 'en', example: 'fr' })
  lang: string = DEFAULT_LANG;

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
