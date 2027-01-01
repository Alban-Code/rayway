import { ApiProperty } from '@nestjs/swagger';
import {
  Category,
  Color,
  Attribute,
  Rarity,
  VariantType,
} from '../../generated/prisma/enums.js';

export class CardTypeDto {
  @ApiProperty({ example: 'straw-hat-crew' })
  code!: string;

  @ApiProperty({ example: 'Straw Hat Crew' })
  label!: string;
}

export class CardVariantDto {
  @ApiProperty({ type: String, example: 'OP01-001_r1' })
  variantCode!: string;

  @ApiProperty({ example: 'Regular', enum: VariantType })
  variantType!: VariantType;

  @ApiProperty({ type: Boolean })
  isPromo!: boolean;

  @ApiProperty({ type: Boolean })
  isStarter!: boolean;

  @ApiProperty({
    description: 'URL of the image, in the served language',
    type: String,
    nullable: true,
  })
  imageUrl!: string | null;

  @ApiProperty({
    description:
      "Langue de l'image servie : la langue demandée, sinon l'anglais",
    type: String,
    example: 'en',
  })
  language!: string;
}

export class BannedPairDto {
  @ApiProperty({ type: String, example: 'OP11-067' })
  code!: string;

  @ApiProperty({ type: String, example: 'Charlotte Katakuri' })
  name!: string;
}

export class CardListItemDto {
  @ApiProperty({ type: String, example: 'OP01-001' })
  code!: string;

  @ApiProperty({ type: String, example: 'Monkey D. Luffy' })
  name!: string;

  @ApiProperty({ enum: Category, example: 'Leader' })
  category!: Category;

  @ApiProperty({ isArray: true, enum: Color })
  colors!: Color[];

  @ApiProperty({ type: Number, nullable: true })
  cost!: number | null;

  @ApiProperty({ type: Number, nullable: true })
  counterAmount!: number | null;

  @ApiProperty({ type: Number, nullable: true })
  power!: number | null;

  @ApiProperty({ type: Number, nullable: true })
  life!: number | null;

  @ApiProperty({ isArray: true, enum: Attribute })
  attributes!: Attribute[];

  @ApiProperty({ enum: Rarity })
  rarity!: Rarity;

  @ApiProperty({ type: [CardTypeDto] })
  types!: CardTypeDto[];

  @ApiProperty({ type: String, nullable: true })
  effect!: string | null;

  @ApiProperty({ type: String, nullable: true })
  triggerEffect!: string | null;

  @ApiProperty({ type: [CardVariantDto] })
  variants!: CardVariantDto[];

  @ApiProperty({ type: String, example: 'OP01' })
  setCode!: string;

  @ApiProperty({
    type: Number,
    nullable: true,
    description: 'Plus haut bloc des illustrations, liste du bloc 4 comprise',
  })
  block!: number | null;

  @ApiProperty({ type: Boolean })
  banned!: boolean;

  @ApiProperty({
    type: [BannedPairDto],
    description: 'Cartes interdites dans un même deck que celle-ci',
  })
  bannedPairs!: BannedPairDto[];

  @ApiProperty({
    description:
      "Langue des textes servis : la langue demandée, sinon l'anglais",
    type: String,
    example: 'fr',
  })
  language!: string;
}

export class PaginatedCardsDto {
  @ApiProperty({ type: [CardListItemDto] })
  items!: CardListItemDto[];

  @ApiProperty()
  total!: number;

  @ApiProperty()
  page!: number;

  @ApiProperty()
  limit!: number;
}
