import { Navigation } from "../components/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <Navigation />
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Card className="shadow-lg">
          <CardHeader className="text-center bg-gradient-to-r from-green-600 to-teal-600 text-white">
            <CardTitle className="text-3xl font-bold">Privacy Policy</CardTitle>
            <p className="text-green-100 mt-2">Sttribe - Ebirtts Technologies Private Limited</p>
          </CardHeader>
          <CardContent className="p-8 space-y-6">
            <div className="prose max-w-none">
              <p className="text-sm text-gray-600 mb-6">
                This Privacy Policy describes how Ebirtts Technologies Private Limited ("we", "us", or "our") collects, uses, and protects your personal information when you use Sttribe ("the Service").
              </p>

              <h2 className="text-xl font-semibold text-gray-800 mb-4">1. Information We Collect</h2>
              
              <h3 className="text-lg font-medium text-gray-800 mb-2">Personal Information</h3>
              <p className="text-gray-700 mb-4">We collect information you provide directly to us, including:</p>
              <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
                <li>Name, email address, and phone number</li>
                <li>Profile information and preferences</li>
                <li>Payment information (processed securely by third-party providers)</li>
                <li>Communications with our support team</li>
              </ul>

              <h3 className="text-lg font-medium text-gray-800 mb-2">Usage Information</h3>
              <p className="text-gray-700 mb-4">We automatically collect certain information about your use of our Service:</p>
              <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
                <li>Device information (IP address, browser type, operating system)</li>
                <li>Usage patterns and interactions with the Service</li>
                <li>Log files and analytics data</li>
                <li>Cookies and similar tracking technologies</li>
              </ul>

              <h2 className="text-xl font-semibold text-gray-800 mb-4">2. How We Use Your Information</h2>
              <p className="text-gray-700 mb-2">We use your information to:</p>
              <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
                <li>Provide, maintain, and improve our Service</li>
                <li>Process transactions and manage subscriptions</li>
                <li>Send you important updates and notifications</li>
                <li>Provide customer support and respond to inquiries</li>
                <li>Detect and prevent fraud or security issues</li>
                <li>Comply with legal obligations</li>
                <li>Conduct research and analytics to improve our Service</li>
              </ul>

              <h2 className="text-xl font-semibold text-gray-800 mb-4">3. Information Sharing and Disclosure</h2>
              <p className="text-gray-700 mb-4">We do not sell your personal information. We may share your information in the following circumstances:</p>
              
              <h3 className="text-lg font-medium text-gray-800 mb-2">With Your Consent</h3>
              <p className="text-gray-700 mb-4">We may share information when you give us explicit consent to do so.</p>

              <h3 className="text-lg font-medium text-gray-800 mb-2">Service Providers</h3>
              <p className="text-gray-700 mb-4">We work with third-party service providers who help us operate our Service, including:</p>
              <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
                <li>Payment processors (Razorpay)</li>
                <li>Cloud hosting providers (Firebase)</li>
                <li>Communication services (WhatsApp API, Email services)</li>
                <li>Analytics providers</li>
              </ul>

              <h3 className="text-lg font-medium text-gray-800 mb-2">Legal Requirements</h3>
              <p className="text-gray-700 mb-4">We may disclose information if required by law or in response to valid legal requests.</p>

              <h2 className="text-xl font-semibold text-gray-800 mb-4">4. Data Security</h2>
              <p className="text-gray-700 mb-4">We implement appropriate security measures to protect your personal information:</p>
              <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
                <li>Encryption of data in transit and at rest</li>
                <li>Regular security assessments and updates</li>
                <li>Access controls and authentication measures</li>
                <li>Secure payment processing through certified providers</li>
              </ul>

              <h2 className="text-xl font-semibold text-gray-800 mb-4">5. Data Retention</h2>
              <p className="text-gray-700 mb-4">
                We retain your personal information for as long as necessary to provide our Service and fulfill the purposes outlined in this Privacy Policy. We may retain certain information for longer periods as required by law or for legitimate business purposes.
              </p>

              <h2 className="text-xl font-semibold text-gray-800 mb-4">6. Your Rights and Choices</h2>
              <p className="text-gray-700 mb-2">You have the following rights regarding your personal information:</p>
              <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
                <li><strong>Access:</strong> Request a copy of your personal information</li>
                <li><strong>Correction:</strong> Update or correct inaccurate information</li>
                <li><strong>Deletion:</strong> Request deletion of your personal information</li>
                <li><strong>Portability:</strong> Request a copy of your data in a structured format</li>
                <li><strong>Restriction:</strong> Limit how we process your information</li>
                <li><strong>Objection:</strong> Object to certain types of processing</li>
              </ul>

              <h2 className="text-xl font-semibold text-gray-800 mb-4">7. Cookies and Tracking</h2>
              <p className="text-gray-700 mb-4">
                We use cookies and similar technologies to improve your experience, analyze usage, and provide personalized content. You can control cookie settings through your browser preferences.
              </p>

              <h2 className="text-xl font-semibold text-gray-800 mb-4">8. Children's Privacy</h2>
              <p className="text-gray-700 mb-4">
                Our Service is not intended for children under 18. We do not knowingly collect personal information from children under 18. If you believe we have collected such information, please contact us immediately.
              </p>

              <h2 className="text-xl font-semibold text-gray-800 mb-4">9. International Data Transfers</h2>
              <p className="text-gray-700 mb-4">
                Your information may be transferred to and processed in countries other than your own. We ensure appropriate safeguards are in place to protect your personal information during such transfers.
              </p>

              <h2 className="text-xl font-semibold text-gray-800 mb-4">10. Third-Party Links</h2>
              <p className="text-gray-700 mb-4">
                Our Service may contain links to third-party websites or services. We are not responsible for the privacy practices of these third parties. We encourage you to review their privacy policies.
              </p>

              <h2 className="text-xl font-semibold text-gray-800 mb-4">11. Changes to This Policy</h2>
              <p className="text-gray-700 mb-4">
                We may update this Privacy Policy from time to time. We will notify you of any material changes by posting the updated policy on our website and sending an email notification.
              </p>

              <h2 className="text-xl font-semibold text-gray-800 mb-4">12. Contact Us</h2>
              <p className="text-gray-700 mb-4">
                If you have questions about this Privacy Policy or our privacy practices, please contact us:
              </p>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="font-semibold">Ebirtts Technologies Private Limited</p>
                <p>Email: privacy@sttribe.com</p>
                <p>Support: support@sttribe.com</p>
                <p>Website: https://sttribe.com</p>
              </div>

              <h2 className="text-xl font-semibold text-gray-800 mb-4">13. Governing Law</h2>
              <p className="text-gray-700 mb-4">
                This Privacy Policy is governed by the laws of India. Any disputes shall be subject to the jurisdiction of courts in Bangalore, Karnataka, India.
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