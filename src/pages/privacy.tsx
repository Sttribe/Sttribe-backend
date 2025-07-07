import { Link } from "wouter";
import { ArrowLeft } from "lucide-react";

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Link href="/" className="inline-flex items-center text-white hover:text-purple-200 mb-8 transition-colors">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Home
        </Link>
        
        <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 md:p-8 text-white">
          <h1 className="text-3xl md:text-4xl font-bold mb-8 text-center">Privacy Policy</h1>
          <p className="text-center text-purple-200 mb-8">Sttribe [Ebirtts Technologies Private Limited]</p>
          
          <div className="space-y-6 text-sm md:text-base leading-relaxed">
            <section>
              <p className="mb-4">
                Ebirtts Technologies Private Limited ("Sttribe", "we", "our", or "us") is committed to protecting the privacy 
                and personal data of our users. This Privacy Policy outlines how we collect, use, disclose, and protect your 
                information when you use our platform, including our website (www.sttribe.com), mobile app, and related services ("Platform").
              </p>
            </section>

            <section>
              <h2 className="text-xl md:text-2xl font-semibold mb-4 text-purple-200">1. Information We Collect</h2>
              <p className="mb-4">We collect the following types of information:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li><strong>Personal Information:</strong> Name, email address, mobile number, and payment details provided during sign-up, tribe creation, and subscription payment.</li>
                <li><strong>Technical Data:</strong> IP address, browser type, device information, operating system, access time, and page views.</li>
                <li><strong>Usage Data:</strong> Preferences, OTT platforms selected, beneficiary contacts (optional), tribe activity, and payment interactions.</li>
                <li><strong>Cookies and Tracking:</strong> Cookies help us analyze traffic, personalize content, and remember user preferences.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl md:text-2xl font-semibold mb-4 text-purple-200">2. How We Use Your Information</h2>
              <p className="mb-4">We use your data for the following purposes:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>To process transactions and manage tribe/subscription services.</li>
                <li>To send confirmation messages, reminders, and support notifications.</li>
                <li>To improve website functionality, user experience, and our service offerings.</li>
                <li>To comply with legal and regulatory obligations.</li>
                <li>For marketing and promotional purposes (with your consent).</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl md:text-2xl font-semibold mb-4 text-purple-200">3. Data Sharing and Disclosure</h2>
              <p className="mb-4">We <strong>do not sell</strong> your personal data. However, we may share limited information:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>With payment processors (e.g., Razorpay) to complete transactions.</li>
                <li>With OTT partners (e.g., for coupon code generation or backend activations).</li>
                <li>With third-party service providers like WhatsApp or email tools for communication.</li>
                <li>When required by law, regulation, or court order.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl md:text-2xl font-semibold mb-4 text-purple-200">4. Data Storage and Security</h2>
              <ul className="list-disc pl-6 space-y-2">
                <li>All personal data is stored securely on cloud infrastructure (e.g., Firebase, AWS).</li>
                <li>We implement encryption, firewalls, and access control to safeguard your information.</li>
                <li>Tribe access and payment records are logged and protected via hashed credentials.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl md:text-2xl font-semibold mb-4 text-purple-200">5. Cookies Policy</h2>
              <p className="mb-4">We use cookies to:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Store login sessions and authentication tokens.</li>
                <li>Analyze website traffic via tools like Google Analytics.</li>
                <li>Customize and remember user preferences.</li>
              </ul>
              <p>You can control cookie permissions through your browser settings.</p>
            </section>

            <section>
              <h2 className="text-xl md:text-2xl font-semibold mb-4 text-purple-200">6. User Rights</h2>
              <p className="mb-4">You have the right to:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Access or correct your data through your account settings.</li>
                <li>Request deletion of your account and related data.</li>
                <li>Opt-out of non-essential communications.</li>
                <li>Withdraw consent (where applicable).</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl md:text-2xl font-semibold mb-4 text-purple-200">7. Third-Party Links</h2>
              <p>
                Our platform may contain links to third-party websites or OTT services. We are not responsible for their 
                content or data policies. Please review their respective privacy policies.
              </p>
            </section>

            <section>
              <h2 className="text-xl md:text-2xl font-semibold mb-4 text-purple-200">8. Children's Privacy</h2>
              <p>
                Our platform is not intended for individuals under the age of 13. We do not knowingly collect personal 
                information from children.
              </p>
            </section>

            <section>
              <h2 className="text-xl md:text-2xl font-semibold mb-4 text-purple-200">9. Updates to This Policy</h2>
              <p>
                We may update this Privacy Policy from time to time. The updated version will be posted on our website 
                with the effective date.
              </p>
            </section>

            <section>
              <h2 className="text-xl md:text-2xl font-semibold mb-4 text-purple-200">10. Contact Us</h2>
              <p>
                If you have any questions or concerns about this Privacy Policy, contact us:
                <br />
                📧 Email: support@sttribe.com
                <br />
                📍 Registered Address: Shravanthi Paramount, Hulimavu, Bangalore
              </p>
              <p className="mt-4">
                By using the Sttribe platform, you consent to the collection and use of information in accordance with this Privacy Policy.
              </p>
            </section>

            <div className="text-center mt-8 pt-6 border-t border-white/20">
              <p className="text-sm text-purple-200">
                Last updated: June 10, 2025
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}