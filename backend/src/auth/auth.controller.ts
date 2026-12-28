import { Body, Post ,  Controller, UseGuards, Req , Patch} from '@nestjs/common';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { AuthService } from './auth.service.js';
import { JwtAuthGuard } from './guards/jwt-auth.guard.js';
import { ChangePasswordDto } from './dto/change-password.dto.js';
import { ForgotPasswordDto } from './dto/forgot-password.dto.js';
import { ResetPasswordDto } from './dto/reset-password.dto.js';
import { Throttle } from '@nestjs/throttler';
import {  ApiTags,  ApiOperation,  ApiResponse, ApiBearerAuth, } from '@nestjs/swagger';


@ApiTags('Authentication')
@Controller('auth')
export class AuthController {

    constructor(
        private readonly authService: AuthService,
    ) {}

    //register
    @Post('register')
        register(@Body() registerDto: RegisterDto) {
            return this.authService.register(registerDto);
    }   

    
    //login
    @ApiOperation({ summary: 'Login with email and password' })
    @ApiResponse({ status: 200, description: 'Login successful. Returns JWT access token.' })
    @Throttle({ default: { limit: 5, ttl: 60000 } })
    @Post('login')
        login(@Body() loginDto: LoginDto) {
            return this.authService.login(loginDto);
    }
    

    // to  logout
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Logout and invalidate current sessions' })
    @ApiResponse({ status: 200, description: 'Logout successful' })
    @ApiResponse({ status: 401, description: 'Unauthorized - JWT missing or invalid' })
    @UseGuards(JwtAuthGuard)
    @Post('logout')
        logout(
            @Req() req: { user: { sub: string } }) {
            return this.authService.logout(req.user.sub);
    }

    // to change the password
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Change the current user password' })
    @ApiResponse({ status: 200, description: 'Password changed successfully' })
    @ApiResponse({ status: 400, description: 'Current password is incorrect or new password is invalid' })
    @ApiResponse({ status: 401, description: 'Unauthorized - JWT missing or invalid' })
    @UseGuards(JwtAuthGuard)
    @Patch('change-password')
        changePassword(
            @Body() changePasswordDto: ChangePasswordDto,
            @Req() req: { user: { sub: string } }) {
            return this.authService.changePassword(req.user.sub, changePasswordDto);
    }

    //forget password
    @ApiOperation({ summary: 'Request a password reset email' })
    @ApiResponse({ status: 200, description: 'Reset email requested. If the email is registered, a link will be sent.' })
    @ApiResponse({ status: 429, description: 'Too many requests' })
    @Throttle({ default: { limit: 3, ttl: 60000 } })
    @Post('forgot-password')
    forgotPassword(@Body() forgotPasswordDto: ForgotPasswordDto) {
        return this.authService.forgotPassword(forgotPasswordDto.email);
    }


    //reset password
    @ApiOperation({ summary: 'Reset password using a valid reset token' })
    @ApiResponse({ status: 200, description: 'Password reset successfully' })
    @ApiResponse({ status: 400, description: 'Invalid or expired reset token' })
    @ApiResponse({ status: 429, description: 'Too many requests' })
    @Throttle({ default: { limit: 5, ttl: 60000 } })
    @Post('reset-password')
    resetPassword(@Body() resetPasswordDto: ResetPasswordDto) {
            return this.authService.resetPassword(
                resetPasswordDto.token,
                resetPasswordDto.newPassword,);
    }


}
