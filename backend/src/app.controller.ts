import { Controller, Get } from '@nestjs/common';
import { AppService, type ApiStatus } from './app.service.js';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getStatus(): ApiStatus {
    return this.appService.getStatus();
  }
}
