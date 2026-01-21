import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ConfluenceController } from './confluence.controller';
import { ConfluenceService } from './confluence.service';
import { GeminiService } from './gemini.service';

@Module({
  imports: [ConfigModule],
  controllers: [ConfluenceController],
  providers: [ConfluenceService, GeminiService],
})
export class ConfluenceModule {}
