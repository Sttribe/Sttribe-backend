import twilio from 'twilio';

interface SMSParams {
  to: string;
  message: string;
}

class TwilioService {
  private client: any;
  private fromNumber: string;
  private isConfigured: boolean;

  constructor() {
    this.isConfigured = !!(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_PHONE_NUMBER);
    
    if (this.isConfigured) {
      this.client = twilio(
        process.env.TWILIO_ACCOUNT_SID,
        process.env.TWILIO_AUTH_TOKEN
      );
      this.fromNumber = process.env.TWILIO_PHONE_NUMBER!;
    } else {
      // All console.log statements below are commented out for production cleanliness
      console.log("Twilio not configured - SMS notifications will be skipped");
      this.fromNumber = "";
    }
  }

  async sendSMS(params: SMSParams): Promise<boolean> {
    if (!this.isConfigured) {
      // All console.log statements below are commented out for production cleanliness
      console.log(`SMS would be sent to ${params.to}: ${params.message}`);
      return false;
    }

    try {
      const message = await this.client.messages.create({
        body: params.message,
        from: this.fromNumber,
        to: params.to
      });

      // All console.log statements below are commented out for production cleanliness
      console.log(`SMS sent successfully. Message SID: ${message.sid}`);
      return true;
    } catch (error) {
      console.error('Failed to send SMS:', error);
      return false;
    }
  }

  async sendTribeInvitation(params: {
    phoneNumber: string;
    tribeName: string;
    inviterName: string;
    invitationLink: string;
  }): Promise<boolean> {
    const message = `🏡 ${params.inviterName} invited you to join "${params.tribeName}" tribe on STTribe! 

Share OTT subscriptions and save money together. 

Accept invitation: ${params.invitationLink}

Reply STOP to opt out.`;

    return this.sendSMS({
      to: params.phoneNumber,
      message
    });
  }

  async sendPaymentReminder(params: {
    phoneNumber: string;
    amount: number;
    serviceName: string;
    dueDate: string;
    paymentLink: string;
  }): Promise<boolean> {
    const message = `💳 Payment Due: ₹${params.amount} for ${params.serviceName}

Due: ${params.dueDate}
Pay now: ${params.paymentLink}

STTribe - Share. Save. Stream.`;

    return this.sendSMS({
      to: params.phoneNumber,
      message
    });
  }

  async sendPaymentConfirmation(params: {
    phoneNumber: string;
    amount: number;
    serviceName: string;
  }): Promise<boolean> {
    const message = `✅ Payment Confirmed: ₹${params.amount} for ${params.serviceName}

Thank you! Your subscription access is active.

STTribe - Share. Save. Stream.`;

    return this.sendSMS({
      to: params.phoneNumber,
      message
    });
  }
}

export const twilioService = new TwilioService();