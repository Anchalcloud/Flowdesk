import { Injectable } from '@nestjs/common';
import nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
    private transporter = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 587,
        secure: false,
        auth: {
            user: process.env.MAIL_USER,
            pass: process.env.MAIL_PASSWORD,
        },
    });

    async sendPasswordResetEmail(email: string, resetLink: string) {
        await this.transporter.sendMail({
            from: process.env.MAIL_USER,
            to: email,
            subject: 'FlowDesk Password Reset',
            html: `
                <h2>Reset Your FlowDesk Password</h2>
                <p>We received a request to reset your password.</p>
                <p>Click the link below to reset it:</p>
                <a href="${resetLink}">Reset Password</a>
                <p>This link will expire in 1 hour.</p>
                <p>If you did not request this, you can ignore this email.</p>
            `,
        });
    }
}