import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('root', () => {
    it('reports that the API is up', () => {
      const status = appController.getStatus();
      expect(status.name).toBe('Notes API');
      expect(status.status).toBe('ok');
      expect(Number.isNaN(Date.parse(status.timestamp))).toBe(false);
    });
  });
});
