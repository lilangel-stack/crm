import { Module } from '@nestjs/common';
import { ActivitiesService } from './application/activities.service';
import { ACTIVITY_REPOSITORY } from './domain/activity.repository';
import { PrismaActivityRepository } from './infrastructure/prisma-activity.repository';
import { ActivitiesController } from './presentation/activities.controller';

@Module({
  controllers: [ActivitiesController],
  providers: [
    ActivitiesService,
    {
      provide: ACTIVITY_REPOSITORY,
      useClass: PrismaActivityRepository,
    },
  ],
  exports: [ActivitiesService],
})
export class ActivitiesModule {}
