import twilio from 'twilio';
import { defineString, defineSecret } from 'firebase-functions/params';

// Firebase parameterized configuration
const TWILIO_ACCOUNT_SID = defineString('TWILIO_ACCOUNT_SID');
const TWILIO_AUTH_TOKEN = defineSecret('TWILIO_AUTH_TOKEN');
const TWILIO_PHONE_NUMBER = defineString('TWILIO_PHONE_NUMBER');





export interface WhatsAppMessage {
  to: string;
  message: string;
  mediaUrl?: string;
}

export interface TribeInviteData {
  tribeName: string;
  inviterName: string;
  joinLink: string;
}

export interface PaymentReminderData {
  tribeName: string;
  subscriptionName: string;
  amount: number;
  dueDate: string;
}

export interface SubscriptionUpdateData {
  tribeName: string;
  subscriptionName: string;
  action: 'added' | 'removed' | 'renewed';
  details?: string;
}

export class WhatsAppService {
  private formatPhoneNumber(phoneNumber: string): string {
    // Remove all non-digit characters
    const cleaned = phoneNumber.replace(/\D/g, '');
    
    // Add country code if not present
    if (cleaned.startsWith('91') && cleaned.length === 12) {
      return `+${cleaned}`;
    } else if (cleaned.length === 10) {
      return `+91${cleaned}`;
    } else if (cleaned.startsWith('+')) {
      return phoneNumber;
    }
    
    return `+${cleaned}`;
  }


  async sendWhatsAppMessage(data: {
  to: string;
  variables?: Record<string, string>; // Instead of just `name`
  contentSid: string;
}): Promise<boolean> {
  try {
    const client = twilio(
      TWILIO_ACCOUNT_SID.value(),
      TWILIO_AUTH_TOKEN.value()
    );
    const formattedNumber = this.formatPhoneNumber(data.to);
    console.log(TWILIO_PHONE_NUMBER.value() );
    console.log(data)
    const message = await client.messages.create({
      from: `whatsapp:${TWILIO_PHONE_NUMBER .value()}`,
      to: `whatsapp:${formattedNumber}`,
      contentSid: data.contentSid,
      contentVariables: JSON.stringify(data.variables ),
    });

    console.log(`WhatsApp template message sent successfully. SID: ${message.sid}`);
    return true;
  } catch (error) {
    console.error("Error sending WhatsApp template message:", error);
    return false;
  }
}



  async sendMessage(data: WhatsAppMessage): Promise<boolean> {
    try {
      const formattedNumber = this.formatPhoneNumber(data.to);
      const client = twilio(
      TWILIO_ACCOUNT_SID.value(),
      TWILIO_AUTH_TOKEN.value()
    );
      
      const messageOptions: any = {
        from: `whatsapp:${TWILIO_PHONE_NUMBER .value()}`,
        to: `whatsapp:${formattedNumber}`,
        body: data.message
      };

      if (data.mediaUrl) {
        messageOptions.mediaUrl = data.mediaUrl;
      }

      const message = await client.messages.create(messageOptions);
      
      console.log(`WhatsApp message sent successfully. SID: ${message.sid}`);
      return true;
    } catch (error) {
      console.error('Error sending WhatsApp message:', error);
      return false;
    }
  }

  async sendTribeInvitation(phoneNumber: string, data: TribeInviteData): Promise<boolean> {
    const message = `🎉 *Tribe Invitation - STTribe*

Hi! ${data.inviterName} has invited you to join "${data.tribeName}" tribe on STTribe.

💰 *Save money together* by sharing streaming subscriptions like Netflix, Prime Video, Disney+ and more!

🔗 *Join now:* ${data.joinLink}

📱 Download STTribe app and start saving on your entertainment expenses!

---
STTribe - Share. Save. Stream.`;

    return this.sendMessage({
      to: phoneNumber,
      message: message
    });
  }

  async sendPaymentReminder(phoneNumber: string, data: PaymentReminderData): Promise<boolean> {
    const message = `💳 *Payment Reminder - STTribe*

Hi! This is a friendly reminder for your shared subscription payment.

🎬 *Subscription:* ${data.subscriptionName}
👥 *Tribe:* ${data.tribeName}
💰 *Amount Due:* ₹${data.amount}
📅 *Due Date:* ${data.dueDate}

Please complete your payment to continue enjoying shared streaming services.

🔗 Pay now: https://sttribe.com/payments

---
STTribe - Share. Save. Stream.`;

    return this.sendMessage({
      to: phoneNumber,
      message: message
    });
  }

  async sendSubscriptionUpdate(phoneNumber: string, data: SubscriptionUpdateData): Promise<boolean> {
    let actionText = '';
    let emoji = '';
    
    switch (data.action) {
      case 'added':
        actionText = 'New subscription added';
        emoji = '🎉';
        break;
      case 'removed':
        actionText = 'Subscription removed';
        emoji = '❌';
        break;
      case 'renewed':
        actionText = 'Subscription renewed';
        emoji = '🔄';
        break;
    }

    const message = `${emoji} *Subscription Update - STTribe*

${actionText} in your tribe "${data.tribeName}"

🎬 *Subscription:* ${data.subscriptionName}
${data.details ? `📋 *Details:* ${data.details}` : ''}

Check the STTribe app for more information and updated payment details.

🔗 Open app: https://sttribe.com

---
STTribe - Share. Save. Stream.`;

    return this.sendMessage({
      to: phoneNumber,
      message: message
    });
  }

  async sendWelcomeMessage(phoneNumber: string, userName: string): Promise<boolean> {
    const message = `🎉 *Welcome to STTribe!*

Hi ${userName}! Welcome to the smart way to share streaming subscriptions.

✨ *What you can do:*
• Create or join tribes with family & friends
• Share Netflix, Prime Video, Disney+ & more
• Split costs automatically
• Chat about shows & movies
• Get payment reminders

🚀 *Get started:*
1. Complete your profile
2. Create your first tribe
3. Invite family & friends
4. Start sharing subscriptions

Need help? Reply with "HELP" anytime.

---
STTribe - Share. Save. Stream.`;

    return this.sendMessage({
      to: phoneNumber,
      message: message
    });
  }

  async sendPaymentConfirmation(phoneNumber: string, tribeName: string, subscriptionName: string, amount: number): Promise<boolean> {
    const message = `✅ *Payment Confirmed - STTribe*

Your payment has been successfully processed!

🎬 *Subscription:* ${subscriptionName}
👥 *Tribe:* ${tribeName}
💰 *Amount Paid:* ₹${amount}
📅 *Date:* ${new Date().toLocaleDateString('en-IN')}

You can now enjoy shared streaming access. Check the app for subscription credentials.

🔗 Access credentials: https://sttribe.com/subscriptions

---
STTribe - Share. Save. Stream.`;

    return this.sendMessage({
      to: phoneNumber,
      message: message
    });
  }

  async sendGeneralNotification(phoneNumber: string, tribeName: string, message: string): Promise<boolean> {
    const formattedMessage = `📢 *Tribe Update - STTribe*

*Tribe:* ${tribeName}

${message}

🔗 Open STTribe: https://sttribe.com

---
STTribe - Share. Save. Stream.`;

    return this.sendMessage({
      to: phoneNumber,
      message: formattedMessage
    });
  }

  async sendBulkMessage(phoneNumbers: string[], message: string): Promise<{ success: number; failed: number }> {
    let success = 0;
    let failed = 0;

    for (const phoneNumber of phoneNumbers) {
      const result = await this.sendMessage({
        to: phoneNumber,
        message: message
      });
      
      if (result) {
        success++;
      } else {
        failed++;
      }
      
      // Add delay between messages to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    return { success, failed };
  }
}

export const whatsappService = new WhatsAppService();
//  whatsappService.sendWhatsAppMessage({
//             to: "8987603266",
//             name:  'there',
//             contentSid: "HX3587a57ab16a06e2a987951fee75604c"
//           });