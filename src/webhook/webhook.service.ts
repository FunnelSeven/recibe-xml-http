import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class WebhookService {
  private readonly n8nWebhookUrl: string =
    process.env.N8N_WEBHOOK_URL ||
    'https://automatizaciones-n8n.623qyf.easypanel.host/webhook/crear-contacto';

  async forwardXmlToN8n(xmlBody: string): Promise<any> {
    console.log(`[WebhookService] Iniciando reenvío a n8n...`);
    console.log(`[WebhookService] URL destino: ${this.n8nWebhookUrl}`);
    console.log(`[WebhookService] Tamaño del XML: ${xmlBody.length} caracteres`);

    try {
      const response = await axios.post(this.n8nWebhookUrl, xmlBody, {
        headers: {
          'Content-Type': 'application/xml',
        },
        timeout: 30000, // 30 segundos timeout
      });

      console.log(`[WebhookService] ✅ XML enviado correctamente a n8n`);
      console.log(`[WebhookService] Status de n8n: ${response.status}`);

      return {
        success: true,
        message: 'XML enviado correctamente a n8n',
        timestamp: new Date().toISOString(),
        n8nResponse: response.data,
      };
    } catch (error) {
      console.error(`[WebhookService] ❌ Error al enviar XML a n8n:`, error.message);

      if (axios.isAxiosError(error)) {
        const statusCode = error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR;
        throw new HttpException(
          {
            success: false,
            error: `Error al conectar con n8n: ${error.message}`,
            timestamp: new Date().toISOString(),
          },
          statusCode,
        );
      }

      throw new HttpException(
        {
          success: false,
          error: error.message || 'Error interno del servidor',
          timestamp: new Date().toISOString(),
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  validateXmlBody(body: string): void {
    if (!body || body.trim().length === 0) {
      console.log(`[WebhookService] ❌ XML vacío o inválido`);
      throw new HttpException(
        {
          success: false,
          error: 'XML vacío o inválido',
          timestamp: new Date().toISOString(),
        },
        HttpStatus.BAD_REQUEST,
      );
    }

    // Validación básica de que parece ser XML
    const trimmedBody = body.trim();
    if (!trimmedBody.startsWith('<') || !trimmedBody.endsWith('>')) {
      console.log(`[WebhookService] ❌ El contenido no parece ser XML válido`);
      throw new HttpException(
        {
          success: false,
          error: 'XML vacío o inválido',
          timestamp: new Date().toISOString(),
        },
        HttpStatus.BAD_REQUEST,
      );
    }

    console.log(`[WebhookService] ✅ XML validado correctamente`);
  }
}
