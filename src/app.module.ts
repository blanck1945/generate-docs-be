import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfluenceModule } from './confluence/confluence.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    ConfluenceModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
