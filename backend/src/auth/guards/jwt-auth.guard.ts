
import { CanActivate,  ExecutionContext,  Injectable,  UnauthorizedException,} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(   
      private readonly jwtService: JwtService,
      private readonly prisma: PrismaService, 

  ) {}
  

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<{
      headers: { authorization?: string };
      user?: { sub: string; role: string };
    }>();

    const authorization = request.headers.authorization;

    if (!authorization) {
      throw new UnauthorizedException('Missing access token');
    }

    const [type, token] = authorization.split(' ');

    if (type !== 'Bearer' || !token) {
      throw new UnauthorizedException('Invalid authorization format');
    }

    try {
      const payload = await this.jwtService.verifyAsync<{
        sub: string;
        role: string;
        tokenVersion: number;
      }>(token);

          const user = await this.prisma.user.findUnique({
              where: { id: payload.sub },
              select: {
                  id: true,
                  role: true,
                  isActive: true,
                  tokenVersion: true,
              },
          });

          if (!user || !user.isActive) {
            throw new UnauthorizedException('Your account is deactivated');
          }

          if (payload.tokenVersion !== user.tokenVersion) {
            throw new UnauthorizedException('Session expired. Please log in again');
          }

          request.user = {
              sub: user.id,
              role: user.role,
          };

          return true;

    } catch (error: unknown) {
        console.error('JWT verification failed:', error);
        throw new UnauthorizedException('Invalid or expired access token');
    }
  }
}
