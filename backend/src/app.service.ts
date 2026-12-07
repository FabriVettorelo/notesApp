import { Injectable } from '@nestjs/common';

export interface ApiStatus {
  name: string;
  status: 'ok';
  timestamp: string;
}

@Injectable()
export class AppService {
  getStatus(): ApiStatus {
    return {
      name: 'Notes API',
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  }
}
