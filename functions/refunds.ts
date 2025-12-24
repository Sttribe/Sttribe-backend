import { Request, Response } from "express";
import admin from "firebase-admin";
import axios from "axios";
import { razorpayConfig } from "./razorpay";
// Using process.env for Razorpay account number


// Refund collection name
const REFUND_COLLECTION = "refunds";

/**
 * Refund API handler
 * POST /api/refund
 * Body: {
 *   upiId, contactEmail, contactName, referenceId, subscriptionId, amount, tribeId
 * }
 */
export async function refundHandler(req: Request, res: Response) {
  try {
    // Get account number from environment variable
    const account_number = process.env.RAZORPAY_ACCOUNT_NUMBER;
    if (!account_number) {
      return res.status(500).json({ message: "Razorpay account number not configured" });
    }
    const {
      upiId,
      contactEmail,
      contactName,
      referenceId,
      subscriptionId,
      amount,
      tribeId,
    } = req.body;

    if (!upiId || !contactEmail || !contactName || !referenceId || !subscriptionId || !amount || !tribeId) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // Build Razorpay payout payload
    const payoutPayload = {
      account_number,
      amount: Math.round(Number(amount) * 100), // Razorpay expects paise
      currency: "INR",
      mode: "UPI",
      purpose: "refund",
      fund_account: {
        account_type: "vpa",
        vpa: {
          address: upiId,
        },
        contact: {
          name: contactName,
          email: contactEmail,
          contact: upiId.split("@")[0], // fallback to phone from upiId
          type: "employee",
          reference_id: referenceId,
        },
      },
      queue_if_low_balance: true,
      reference_id: referenceId,
    };

    // Call Razorpay Payouts API (direct HTTP request, as SDK does not support payouts)
    const payout = await axios.post(
      "https://api.razorpay.com/v1/payouts",
      payoutPayload,
      {
        auth: {
          username: razorpayConfig.key_id,
          password: razorpayConfig.key_secret,
        },
      }
    );

    // Store refund record in Firestore

    await admin.firestore().collection(REFUND_COLLECTION).add({
      ...payoutPayload,
      payout_id: payout.data.id,
      subscriptionId,
      tribeId,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    return res.json({ success: true, payout: payout.data });
  } catch (error: any) {
    console.error("Refund error:", error);
    return res.status(500).json({ message: "Refund failed", error: error.message });
  }
}
