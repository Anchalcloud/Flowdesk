import { Injectable , ConflictException, UnauthorizedException, BadRequestException} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { ChangePasswordDto } from './dto/change-password.dto.js';
import { EmailService } from '../email/email.service.js';
import { randomBytes, createHash } from 'crypto';


@Injectable()
export class AuthService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly jwtService: JwtService,
        private emailService: EmailService,
    ) {}

    // to register 
    async register(registerDto: RegisterDto) {
        const existingUser = await this.prisma.user.findUnique({
            where: { email: registerDto.email, },
        });

        if (existingUser) {
          throw new ConflictException('Email already registered');
        }

        const passwordHash = await bcrypt.hash(registerDto.password, 10);

        const user = await this.prisma.user.create({
            data: {
                name: registerDto.name,
                email: registerDto.email,
                passwordHash,
            },
        });

        return {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
        }; 
    }

    //to login back 
    async login(loginDto: LoginDto) {
        const user = await this.prisma.user.findUnique({
            where: { email: loginDto.email },
        });
        console.log('Login user found:', !!user);

        if (!user) {
            throw new UnauthorizedException('Invalid email or password');
        }

        if (!user.isActive) {
            throw new UnauthorizedException('Your account has been deactivated');
        }

        const isPasswordValid = await bcrypt.compare(
           loginDto.password, user.passwordHash,
        );

        if (!isPasswordValid) {
            throw new UnauthorizedException('Invalid email or password');
        }

        const accessToken = await this.jwtService.signAsync({
            sub: user.id,
            role: user.role,
            tokenVersion: user.tokenVersion,
        });

        return {
            access_token: accessToken,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
        };
        

    }

    //logout 
    async logout(userId: string) {
        await this.prisma.user.update({
            where: { id: userId },
            data: {
                tokenVersion: {
                    increment: 1,
                },
            },
        });

        return {
            message: 'Logged out successfully',
        };
    }


    // to change the password
    async changePassword(
        userId: string,
        changePasswordDto: ChangePasswordDto,
    ) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });

        if (!user) {
            throw new UnauthorizedException('User not found');
        }

        const isPasswordValid = await bcrypt.compare(
            changePasswordDto.currentPassword,
            user.passwordHash,
        );

        if (!isPasswordValid) {
            throw new UnauthorizedException('Current password is incorrect');
        }

        if (await bcrypt.compare(changePasswordDto.newPassword, user.passwordHash)) {
            throw new BadRequestException( 
                'New password must be different from current password',
            );
        }

        const passwordHash = await bcrypt.hash(
            changePasswordDto.newPassword,
            10,
        );

        await this.prisma.user.update({
            where: { id: userId },
            data: {
                passwordHash,
                tokenVersion: { increment: 1 },
            },
        });

        return {
            message: 'Password changed successfully. Please log in again.',
        };
    }

    //forgot pasword 
    async forgotPassword(email: string) {
        const user = await this.prisma.user.findUnique({
            where: { email },
        });

        if (!user) {
            return {
                message: 'If the email is registered, a reset link will be sent.',
            };
        }

        const resetToken = randomBytes(32).toString('hex');

        const hashedToken = createHash('sha256')
            .update(resetToken)
            .digest('hex');

        const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

        await this.prisma.user.update({
            where: { id: user.id },
            data: {
                resetPasswordToken: hashedToken,
                resetPasswordExpires: expiresAt,
            },
        });

        const resetLink = `http://localhost:5173/reset-password?token=${resetToken}`;

        await this.emailService.sendPasswordResetEmail(
            user.email,
            resetLink,
        );

        return {
            message: 'If the email is registered, a reset link will be sent.',
        };
    }

    //reset password
    async resetPassword(token: string, newPassword: string) {
        const hashedToken = createHash('sha256')
            .update(token)
            .digest('hex');

        const user = await this.prisma.user.findFirst({
            where: {
                resetPasswordToken: hashedToken,
                resetPasswordExpires: {
                    gt: new Date(),
                },
           },
        });

        if (!user) {
            throw new BadRequestException(
                'Invalid or expired password reset token',
            );
        }

        if (await bcrypt.compare(newPassword, user.passwordHash)) {
            throw new BadRequestException(
                'New password must be different from current password',
            );
       }

        const passwordHash = await bcrypt.hash(newPassword, 10);

        await this.prisma.user.update({
            where: { id: user.id },
            data: {
                passwordHash,
                resetPasswordToken: null,
                resetPasswordExpires: null,
                tokenVersion: { increment: 1 },
            },
        });

        return {
            message: 'Password reset successfully. Please log in again.',
        };
    }

}
