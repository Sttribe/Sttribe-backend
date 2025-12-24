import Razorpay from 'razorpay';
import crypto from 'crypto';

// Razorpay configuration - using live keys for production
export const razorpayConfig = {
  key_id: process.env.RAZORPAY_LIVE_KEY_ID || "rzp_live_RPrSOy1pADkWRe",
  key_secret: process.env.RAZORPAY_LIVE_KEY_SECRET || "oinYwVJhGoIbriy4ToOjc6iw"

};

// Log configuration for debugging (without exposing secrets)
console.log('Razorpay Configuration:');
console.log('Key ID:', razorpayConfig.key_id ? `${razorpayConfig.key_id.substring(0, 8)}...` : 'missing');
console.log('Key Secret:', razorpayConfig.key_secret ? 'configured' : 'missing');

// Initialize Razorpay instance
export const razorpay = new Razorpay(razorpayConfig);

// Helper function to create order
export async function createRazorpayOrder(amount: number, currency: string = 'INR', receipt?: string) {
  try {
    const options = {
      amount: amount, // Amount should already be in paise
      currency: currency,
      receipt: receipt || `receipt_${Date.now()}`,
      payment_capture: 1
    };

    const order = await razorpay.orders.create(options);
    return order;
  } catch (error) {
    console.error('Error creating Razorpay order:', error);
    throw error;
  }
}

// Helper function to verify payment signature
export function verifyRazorpayPayment(
  razorpayOrderId: string,
  razorpayPaymentId: string,
  razorpaySignature: string
): boolean {
  try {
    const body = razorpayOrderId + "|" + razorpayPaymentId;
    const expectedSignature = crypto
      .createHmac('sha256', razorpayConfig.key_secret)
      .update(body.toString())
      .digest('hex');

    return expectedSignature === razorpaySignature;
  } catch (error) {
    console.error('Error verifying payment:', error);
    return false;
  }
}

// Helper function to fetch payment details
export async function fetchPaymentDetails(paymentId: string) {
  try {
    const payment = await razorpay.payments.fetch(paymentId);
    return payment;
  } catch (error) {
    console.error('Error fetching payment details:', error);
    throw error;
  }
}