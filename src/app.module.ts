import { Module } from '@nestjs/common';
import { WebhookModule } from './webhook/webhook.module';

@Module({
  imports: [WebhookModule],
  controllers: [],
})
export class AppModule {}
