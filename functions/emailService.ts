import nodemailer from 'nodemailer';

export interface EmailOptions {
  to: string;
  subject: string;
  text?: string;
  html?: string;
}

 class EmailService {
  private transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      service: 'Gmail',
      auth: {
        user: 'support@sttribe.com',
        pass: 'deql vzcw fhhx kdvp' 
      }
    });
  }

  async sendEmail(options: EmailOptions): Promise<void> {
    const mailOptions = {
      from: 'support@sttribe.com',
      to: options.to,
      subject: options.subject,
      text: options.text,
      html: options.html
    };
  
    await this.transporter.sendMail(mailOptions);
  }
} 

export const emailService = new EmailService();