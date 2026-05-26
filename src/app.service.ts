import { ConflictException, Injectable, NotFoundException, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { createClient } from 'redis';
import { PlayerDto } from './dtos/player-dto';
import { ScoreDto } from './dtos/score-dto';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private client;

  constructor() {
    this.client = createClient();
  }

  async onModuleInit() {
    await this.client.connect();
    console.log('Connected to Redis');
  }

  async onModuleDestroy() {
    await this.client.disconnect();
  }

  async formatKey(name: string): Promise<string> {
    return `player:${name}`;
  }

  async createPlayer(player: PlayerDto): Promise<string> {
    const exists = await this.checkPlayerExists(player.name);
    if (exists) {
      throw new ConflictException(`Player "${player.name}" already exists!`);
    }
    const key = await this.formatKey(player.name);
    await this.client.set(key, JSON.stringify(player));
    return `Player "${player.name}" created!`;
  }

  async deletePlayer(player: PlayerDto): Promise<string> {
    const exists = await this.checkPlayerExists(player.name);
    if (!exists) {
      throw new NotFoundException(`Player "${player.name}" does not exist!`);
    }
    const key = await this.formatKey(player.name);
    await this.client.del(key);
    await this.client.zRem('leaderboard', key);
    return `Player "${player.name}" deleted!`;
  }

  async registerScore(registerScoreDto: ScoreDto): Promise<string> {
    const exists = await this.checkPlayerExists(registerScoreDto.name);
    if (!exists) {
      throw new NotFoundException(`Player "${registerScoreDto.name}" does not exist!`);
    }
    else {
      const key = await this.formatKey(registerScoreDto.name);
      await this.client.zAdd('leaderboard', { score: registerScoreDto.score, value: key });
      return `"${registerScoreDto.score}" registered for player "${registerScoreDto.name}"!`;
    }
  }

  async getPlayerPlacement(player: PlayerDto) {
    const key = await this.formatKey(player.name);
    const leaderboard = await this.getLeaderboard();
    const playerEntry = leaderboard.find(entry => entry.value === key);
    if (!playerEntry) {
      throw new NotFoundException(`Player "${player.name}" does not exist on the leaderboard!`);
    }
    const placement = playerEntry.score + 1; 
    return `"${player.name}" is in ${placement}. place on the leaderboard`;
  }

  async getLeaderboard() {
    const leaderboard = await this.client.zRangeWithScores('leaderboard', 0, -1, { REV: true });
    return leaderboard;
  }


  async checkPlayerExists(name: string): Promise<Boolean> {
    const key = await this.formatKey(name);
    const exists = await this.client.exists(key);
    return exists===1;
  }
}
