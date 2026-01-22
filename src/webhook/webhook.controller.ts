import {
  Controller,
  Post,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
  Headers,
  Req,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiBearerAuth,
  ApiConsumes,
} from '@nestjs/swagger';
import { WebhookService } from './webhook.service';
import { AuthGuard } from '../guards/auth.guard';
import { Request } from 'express';

@ApiTags('Webhook')
@Controller('webhook')
export class WebhookController {
  constructor(private readonly webhookService: WebhookService) {}

  @Post('crear-contacto')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('bearer')
  @ApiConsumes('application/xml', 'text/xml', 'text/plain')
  @ApiOperation({
    summary: 'Recibir XML y reenviarlo a n8n',
  })
  @ApiBody({
    description: 'XML del contacto a crear',
    required: true,
    schema: {
      type: 'string',
      example: `<?xml version="1.0" encoding="UTF-8"?>\n<contacto>\n  <nombre>Juan Pérez</nombre>\n  <email>juan@ejemplo.com</email>\n</contacto>`,
    },
  })
  @ApiResponse({
    status: 200,
    description: 'XML enviado correctamente',
  })
  @ApiResponse({
    status: 400,
    description: 'XML vacío o inválido',
  })
  @ApiResponse({
    status: 401,
    description: 'Token no válido',
  })
  @ApiResponse({
    status: 500,
    description: 'Error interno',
  })
  async crearContacto(@Req() req: Request) {
    const body = req.body;
    console.log(`[WebhookController] POST /webhook/crear-contacto recibido`);
    console.log(`[WebhookController] Tipo de body: ${typeof body}`);
    console.log(`[WebhookController] Body: ${typeof body === 'string' ? body.substring(0, 100) : JSON.stringify(body).substring(0, 100)}...`);

    try {
      const xmlBody = typeof body === 'string' ? body : JSON.stringify(body);
      this.webhookService.validateXmlBody(xmlBody);
      const result = await this.webhookService.forwardXmlToN8n(xmlBody);
      console.log(`[WebhookController] ✅ Procesamiento completado`);
      return result;
    } catch (error) {
      console.error(`[WebhookController] ❌ Error:`, error.message);
      throw error;
    }
  }
}
