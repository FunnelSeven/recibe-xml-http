import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';

@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const validToken = process.env.TOKEN_API;
    const request = context.switchToHttp().getRequest<Request>();
    const token = this.extractToken(request);

    console.log(`[AuthGuard] Token configurado: ${validToken ? 'Sí (' + validToken.substring(0, 5) + '...)' : 'NO CONFIGURADO'}`);
    console.log(`[AuthGuard] Token recibido: ${token ? token.substring(0, 5) + '...' : 'NINGUNO'}`);

    if (!validToken) {
      console.log(`[AuthGuard] ❌ TOKEN_API no está configurado en .env`);
      throw new UnauthorizedException({
        success: false,
        error: 'Error de configuración del servidor',
        timestamp: new Date().toISOString(),
      });
    }

    if (!token) {
      console.log(`[AuthGuard] ❌ Token no proporcionado en la petición`);
      throw new UnauthorizedException({
        success: false,
        error: 'Token no proporcionado',
        timestamp: new Date().toISOString(),
      });
    }

    if (token !== validToken) {
      console.log(`[AuthGuard] ❌ Token inválido`);
      throw new UnauthorizedException({
        success: false,
        error: 'Token no válido',
        timestamp: new Date().toISOString(),
      });
    }

    console.log(`[AuthGuard] ✅ Token válido`);
    return true;
  }

  private extractToken(request: Request): string | null {
    const authHeader = request.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      return authHeader.substring(7);
    }
    return null;
  }
}
