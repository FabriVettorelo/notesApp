import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { LoginDto } from './dto/login.dto.js';

@Injectable()
export class AuthService {
  constructor(private readonly jwtService: JwtService) {}

  async login(dto: LoginDto): Promise<{ accessToken: string; email: string }> {
    const demoEmail = process.env.AUTH_DEMO_EMAIL ?? '';
    const demoPassword = process.env.AUTH_DEMO_PASSWORD ?? '';

    const emailMatches = dto.email.toLowerCase() === demoEmail.toLowerCase();
    const passwordMatches = dto.password === demoPassword;

    if (!emailMatches || !passwordMatches) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const accessToken = await this.jwtService.signAsync({ sub: dto.email });
    return { accessToken, email: dto.email };
  }
}
