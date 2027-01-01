import { ApiProperty } from '@nestjs/swagger';

export class ProductDto {
  @ApiProperty({ type: String, example: 'OP-01' })
  code!: string;

  @ApiProperty({ type: String, example: 'ROMANCE DAWN' })
  name!: string;
}
