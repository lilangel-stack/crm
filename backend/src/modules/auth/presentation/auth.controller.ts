import { Body, Controller, Get, HttpCode, HttpStatus, Post, Req, Res } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { CookieOptions, Response } from 'express';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Public } from '../../../common/decorators/public.decorator';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.type';
import type { RequestWithContext } from '../../../common/types/http-request.type';
import type { EnvConfig } from '../../../config/env.schema';
import { AuthService } from '../application/auth.service';
import { ChangePasswordDto } from './dto/change-password.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';

export const REFRESH_TOKEN_COOKIE_NAME = 'crm_refresh_token';

interface AuthResponsePayload {
  accessToken: string;
  user: AuthenticatedUser;
}

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService<EnvConfig, true>,
  ) {}

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { ttl: 60000, limit: 20 } })
  @ApiOperation({ summary: 'Authenticate user and issue Access JWT + HttpOnly refresh cookie' })
  async login(
    @Body() dto: LoginDto,
    @Req() req: RequestWithContext,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AuthResponsePayload> {
    const session = await this.authService.login(dto, this.extractMeta(req));
    res.cookie(REFRESH_TOKEN_COOKIE_NAME, session.refreshToken, this.buildCookieOptions());

    return {
      accessToken: session.accessToken,
      user: session.user,
    };
  }

  @Public()
  @Post('register')
  @Throttle({ default: { ttl: 60000, limit: 15 } })
  @ApiOperation({ summary: 'Register a new public CLIENT account when enabled in settings' })
  async register(
    @Body() dto: RegisterDto,
    @Req() req: RequestWithContext,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AuthResponsePayload> {
    const session = await this.authService.register(dto, this.extractMeta(req));
    res.cookie(REFRESH_TOKEN_COOKIE_NAME, session.refreshToken, this.buildCookieOptions());

    return {
      accessToken: session.accessToken,
      user: session.user,
    };
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Rotate HttpOnly refresh token and issue a fresh Access JWT' })
  async refresh(
    @Req() req: RequestWithContext,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AuthResponsePayload> {
    const rawRefreshToken = this.extractRefreshCookie(req);
    const session = await this.authService.refresh(rawRefreshToken, this.extractMeta(req));
    res.cookie(REFRESH_TOKEN_COOKIE_NAME, session.refreshToken, this.buildCookieOptions());

    return {
      accessToken: session.accessToken,
      user: session.user,
    };
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Revoke current session refresh token and clear cookie' })
  async logout(
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: RequestWithContext,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ loggedOut: boolean }> {
    const rawRefreshToken = this.extractRefreshCookie(req);
    await this.authService.logout(rawRefreshToken, user.id, this.extractMeta(req));
    res.clearCookie(REFRESH_TOKEN_COOKIE_NAME, {
      httpOnly: true,
      sameSite: 'lax',
      secure: this.configService.get('NODE_ENV', { infer: true }) === 'production',
      path: '/api/v1/auth',
    });

    return { loggedOut: true };
  }

  @Get('me')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Return currently authenticated user profile, roles and permissions' })
  me(@CurrentUser() user: AuthenticatedUser): AuthenticatedUser {
    return user;
  }

  @Public()
  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { ttl: 60000, limit: 10 } })
  @ApiOperation({ summary: 'Request a single-use password reset link via email' })
  forgotPassword(
    @Body() dto: ForgotPasswordDto,
    @Req() req: RequestWithContext,
  ): Promise<{ message: string }> {
    return this.authService.forgotPassword(dto.email, this.extractMeta(req));
  }

  @Public()
  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { ttl: 60000, limit: 10 } })
  @ApiOperation({ summary: 'Reset user password using a valid single-use reset token' })
  resetPassword(
    @Body() dto: ResetPasswordDto,
    @Req() req: RequestWithContext,
  ): Promise<{ message: string }> {
    return this.authService.resetPassword(dto, this.extractMeta(req));
  }

  @Post('change-password')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Change password for currently authenticated user and revoke sessions' })
  changePassword(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: ChangePasswordDto,
    @Req() req: RequestWithContext,
  ): Promise<{ message: string }> {
    return this.authService.changePassword(user.id, dto, this.extractMeta(req));
  }

  private extractRefreshCookie(req: RequestWithContext): string | undefined {
    const cookies = req.cookies as Record<string, unknown> | undefined;
    const raw = cookies?.[REFRESH_TOKEN_COOKIE_NAME];
    return typeof raw === 'string' && raw.length > 0 ? raw : undefined;
  }

  private extractMeta(req: RequestWithContext): {
    ipAddress: string | null;
    userAgent: string | null;
  } {
    const userAgentHeader = req.headers['user-agent'];
    return {
      ipAddress: req.ip ?? null,
      userAgent: typeof userAgentHeader === 'string' ? userAgentHeader : null,
    };
  }

  private buildCookieOptions(): CookieOptions {
    const nodeEnv = this.configService.get('NODE_ENV', { infer: true });
    const refreshTtlDays = this.configService.get('JWT_REFRESH_TTL_DAYS', { infer: true });

    return {
      httpOnly: true,
      sameSite: 'lax',
      secure: nodeEnv === 'production',
      path: '/api/v1/auth',
      maxAge: refreshTtlDays * 24 * 60 * 60 * 1000,
    };
  }
}
