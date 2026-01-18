import { Controller, Get } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

@Controller('health')
export class HealthController {
  constructor(@InjectDataSource() private dataSource: DataSource) {}

  @Get()
  async check() {
    try {
      // Test database connection
      await this.dataSource.query('SELECT 1');

      return {
        status: 'ok',
        timestamp: new Date().toISOString(),
        database: 'connected',
        service: 'speaking-room-api',
      };
    } catch (error) {
      return {
        status: 'error',
        timestamp: new Date().toISOString(),
        database: 'disconnected',
        error: error.message,
      };
    }
  }

  @Get('db')
  async checkDatabase() {
    try {
      const result = await this.dataSource.query('SELECT version()');
      const dbInfo = await this.dataSource.query(`
        SELECT 
          current_database() as database,
          current_user as user,
          version() as version
      `);

      return {
        status: 'ok',
        connected: true,
        info: dbInfo[0],
      };
    } catch (error) {
      return {
        status: 'error',
        connected: false,
        error: error.message,
      };
    }
  }
}
