import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { RedisService } from './app.service';

@Module({
  imports: [],
  controllers: [AppController],
  providers: [RedisService],
})
export class AppModule {}
