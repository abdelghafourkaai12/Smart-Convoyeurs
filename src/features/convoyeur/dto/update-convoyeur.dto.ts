import { PartialType } from '@nestjs/swagger';
import { CreateConvoyeurDto } from './create-convoyeur.dto';

export class UpdateConvoyeurDto extends PartialType(CreateConvoyeurDto) {}
