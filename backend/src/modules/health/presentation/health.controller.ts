import { Controller, Get, HttpStatus, Res } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiServiceUnavailableResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { Response } from 'express';
import { Public } from '../../../common/decorators/public.decorator';
import { GetHealthUseCase } from '../application/get-health.use-case';
import { HealthResponseDto } from './dto/health-response.dto';

@ApiTags('Health')
@Public()
@Controller('health')
export class HealthController {
  constructor(private readonly getHealthUseCase: GetHealthUseCase) {}

  @Get()
  @ApiOperation({ summary: 'Check API and PostgreSQL database readiness' })
  @ApiOkResponse({ type: HealthResponseDto, description: 'Service and database are healthy.' })
  @ApiServiceUnavailableResponse({
    type: HealthResponseDto,
    description: 'Service is running, but database dependency is unavailable.',
  })
  async getHealth(@Res({ passthrough: true }) res: Response): Promise<HealthResponseDto> {
    const result = await this.getHealthUseCase.execute();
    if (result.status !== 'ok') {
      res.status(HttpStatus.SERVICE_UNAVAILABLE);
    }
    return result;
  }
}
