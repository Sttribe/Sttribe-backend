import { Navigation } from "../components/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";

export default function RefundPolicy() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <Navigation />
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Card className="shadow-lg">
          <CardHeader className="text-center bg-gradient-to-r from-red-600 to-orange-600 text-white">
            <CardTitle className="text-3xl font-bold">Cancellation and Refund Policy</CardTitle>
            <p className="text-red-100 mt-2">Sttribe - Ebirtts Technologies Private Limited</p>
          </CardHeader>
          <CardContent className="p-8 space-y-6">
            <div className="prose max-w-none">
              <p className="text-sm text-gray-600 mb-6">
                This Cancellation and Refund Policy outlines the terms and conditions for cancellations and refunds for services provided by Sttribe, operated by Ebirtts Technologies Private Limited.
              </p>

              <h2 className="text-xl font-semibold text-gray-800 mb-4">1. General Policy</h2>
              <p className="text-gray-700 mb-4">
                We strive to provide excellent service to all our users. However, we understand that there may be circumstances where you need to cancel your subscription or request a refund. This policy explains how we handle such requests.
              </p>

              <h2 className="text-xl font-semibold text-gray-800 mb-4">2. Subscription Cancellation</h2>
              <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
                <li>Users can cancel their subscription at any time through their account dashboard</li>
                <li>Cancellation will be effective at the end of the current billing cycle</li>
                <li>No partial refunds will be provided for unused portions of the current billing period</li>
                <li>Access to shared subscriptions will continue until the end of the paid period</li>
              </ul>

              <h2 className="text-xl font-semibold text-gray-800 mb-4">3. Refund Eligibility</h2>
              <p className="text-gray-700 mb-2">Refunds may be considered in the following circumstances:</p>
              <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
                <li><strong>Service Disruption:</strong> Significant service outages lasting more than 72 consecutive hours</li>
                <li><strong>Technical Issues:</strong> Persistent technical problems that prevent normal use of the service</li>
                <li><strong>Billing Errors:</strong> Incorrect charges or duplicate payments</li>
                <li><strong>Fraudulent Activity:</strong> Unauthorized charges to your account</li>
              </ul>

              <h2 className="text-xl font-semibold text-gray-800 mb-4">4. Non-Refundable Services</h2>
              <p className="text-gray-700 mb-2">The following are generally non-refundable:</p>
              <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
                <li>Partial subscription periods</li>
                <li>Platform fees and transaction charges</li>
                <li>Third-party subscription costs that have already been processed</li>
                <li>Services used for more than 30 days without complaint</li>
              </ul>

              <h2 className="text-xl font-semibold text-gray-800 mb-4">5. Refund Request Process</h2>
              <p className="text-gray-700 mb-2">To request a refund:</p>
              <ol className="list-decimal list-inside text-gray-700 mb-4 space-y-2">
                <li>Contact our support team at support@sttribe.com</li>
                <li>Provide your account details and reason for the refund request</li>
                <li>Include any relevant documentation or evidence</li>
                <li>Our team will review your request within 5-7 business days</li>
                <li>You will be notified of the decision via email</li>
              </ol>

              <h2 className="text-xl font-semibold text-gray-800 mb-4">6. Refund Processing Time</h2>
              <p className="text-gray-700 mb-4">
                Once a refund is approved:
              </p>
              <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
                <li>Credit card refunds: 5-10 business days</li>
                <li>Bank transfer refunds: 7-14 business days</li>
                <li>Digital wallet refunds: 3-5 business days</li>
                <li>UPI refunds: 1-3 business days</li>
              </ul>

              <h2 className="text-xl font-semibold text-gray-800 mb-4">7. Dispute Resolution</h2>
              <p className="text-gray-700 mb-4">
                If you are not satisfied with our refund decision, you may escalate the matter by:
              </p>
              <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
                <li>Requesting a review from our senior management team</li>
                <li>Providing additional evidence or documentation</li>
                <li>Seeking mediation through consumer protection forums</li>
              </ul>

              <h2 className="text-xl font-semibold text-gray-800 mb-4">8. Chargebacks</h2>
              <p className="text-gray-700 mb-4">
                Before initiating a chargeback with your bank or credit card company, please contact us directly. Chargebacks may result in account suspension and additional fees. We are committed to resolving issues fairly and promptly.
              </p>

              <h2 className="text-xl font-semibold text-gray-800 mb-4">9. Modifications to Services</h2>
              <p className="text-gray-700 mb-4">
                If we make significant changes to our service that materially affect your experience, we will provide advance notice and may offer refunds or service credits to affected users.
              </p>

              <h2 className="text-xl font-semibold text-gray-800 mb-4">10. Contact Information</h2>
              <p className="text-gray-700 mb-4">
                For cancellation requests or refund inquiries, please contact us:
              </p>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="font-semibold">Ebirtts Technologies Private Limited</p>
                <p>Email: support@sttribe.com</p>
                <p>Website: https://sttribe.com</p>
                <p>Response Time: Within 24-48 hours</p>
              </div>

              <h2 className="text-xl font-semibold text-gray-800 mb-4">11. Policy Updates</h2>
              <p className="text-gray-700 mb-4">
                We may update this Refund Policy from time to time. Users will be notified of significant changes via email or through the platform. Continued use of the service after policy changes constitutes acceptance of the updated terms.
              </p>

              <p className="text-sm text-gray-500 mt-8">
                Last updated: June 14, 2025
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}