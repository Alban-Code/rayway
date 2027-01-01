import {
  type ArgumentMetadata,
  BadRequestException,
  Injectable,
  type PipeTransform,
} from '@nestjs/common';

const NULL_CHARACTER = '\0';

function hasNullCharacter(value: unknown): boolean {
  if (typeof value === 'string') return value.includes(NULL_CHARACTER);
  if (typeof value !== 'object' || value === null) return false;
  return Object.values(value).some(hasNullCharacter);
}

// Postgres ne sait pas stocker ce caractère : sans ce refus, la requête échouerait en 500.
// À placer après ValidationPipe, qui a déjà retiré les champs inconnus.
@Injectable()
export class RejectNullCharacterPipe implements PipeTransform {
  transform(value: unknown, { type }: ArgumentMetadata): unknown {
    // « custom » : la session, qui ne vient pas du client.
    if (type !== 'custom' && hasNullCharacter(value)) {
      throw new BadRequestException('Null character not allowed');
    }
    return value;
  }
}
