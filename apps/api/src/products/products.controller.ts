import { Controller, Get, Query } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AllowAnonymous } from '@thallesp/nestjs-better-auth';
import { ProductQueryDto } from './dto/product-query.dto.js';
import { ProductDto } from './dto/product-response.dto.js';
import { ProductsService } from './products.service.js';

@ApiTags('products')
@Controller('products')
@AllowAnonymous()
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  @ApiOperation({ summary: 'Produits Bandai, dans leur ordre de liste' })
  @ApiOkResponse({ type: ProductDto, isArray: true })
  findAll(@Query() query: ProductQueryDto): Promise<ProductDto[]> {
    return this.productsService.findAll(query.lang);
  }
}
