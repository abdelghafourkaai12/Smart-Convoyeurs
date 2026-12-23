import { ChatDto } from './dto/chat.dto';
import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AiService } from './ai.service';

@ApiTags('Convoyeur AI')
@ApiBearerAuth()
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('chat')
  @ApiOperation({
    summary:
      'Envoyer un message à Convoyeur AI — assistant intelligent avec function calling sur la base de données',
  })
  async chat(@Body() dto: ChatDto) {
    const message = await this.aiService.chat(dto.message);
    return { message };
  }
}
