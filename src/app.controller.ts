import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { RedisService } from './app.service';
import { PlayerDto } from './dtos/player-dto';
import { ScoreDto } from './dtos/score-dto';

@Controller('leaderboard')
export class AppController {
  constructor(private readonly redisService: RedisService) {}

  @Post('createPlayer')
  async create(@Body() createPlayerDto: PlayerDto): Promise<string> {
    return this.redisService.createPlayer(createPlayerDto);
  }

  @Post('registerScore')
  async registerScore(@Body() registerScoreDto: ScoreDto): Promise<string> {
    return this.redisService.registerScore(registerScoreDto);
  }

  @Get()
  async getLeaderboard() {
    return this.redisService.getLeaderboard();
  }

  @Post('placement')
  @HttpCode(200)
  async getPlayerPlacement(@Body() player: PlayerDto) {
    return this.redisService.getPlayerPlacement(player);
  }

  @Post('deletePlayer')
  @HttpCode(200)
  async deletePlayer(@Body() player: PlayerDto) {
    return this.redisService.deletePlayer(player);
  }

}
