import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { DEFAULT_LANG } from '../common/constants.js';
import { pickByLang } from '../common/lang/pick-by-lang.js';
import { compareProductCodes } from '../common/product-order.js';
import { ProductDto } from './dto/product-response.dto.js';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(lang: string): Promise<ProductDto[]> {
    const products = await this.prisma.product.findMany({
      include: {
        translations: {
          where: { languageCode: { in: [lang, DEFAULT_LANG] } },
        },
      },
    });

    return products
      .map(({ code, translations }) => ({
        code,
        name: pickByLang(translations, lang)?.name ?? code,
      }))
      .sort((a, b) => compareProductCodes(a.code, b.code));
  }
}
