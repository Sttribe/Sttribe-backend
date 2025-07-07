import { Link } from "wouter";
import { ArrowLeft } from "lucide-react";

export default function RefundPolicy() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Link href="/" className="inline-flex items-center text-white hover:text-purple-200 mb-8 transition-colors">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Home
        </Link>
        
        <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 md:p-8 text-white">
          <h1 className="text-3xl md:text-4xl font-bold mb-8 text-center">Cancellation and Refund Policy</h1>
          <p className="text-center text-purple-200 mb-8">Sttribe [Ebirtts Technologies Private Limited]</p>
          
          <div className="space-y-6 text-sm md:text-base leading-relaxed">
            <section>
              <p className="mb-4">
                This Cancellation and Refund Policy outlines how you can cancel or seek a refund for a subscription, 
                service, or digital access product that you have purchased through the Sttribe platform.
              </p>
            </section>

            <section>
              <h2 className="text-xl md:text-2xl font-semibold mb-4 text-purple-200">1. Cancellations</h2>
              <ul className="list-disc pl-6 space-y-2">
                <li>Cancellations will only be considered if the request is made within 24 hours of placing the order, and before any credentials or OTT access has been shared with the user.</li>
                <li>Cancellation requests will not be entertained if the OTT subscription has already been purchased, credentials have been issued, or the Tribe has been created and activated.</li>
                <li>If you have selected a flexible access plan (e.g., 7-day access), cancellations are not permitted once the payment is processed.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl md:text-2xl font-semibold mb-4 text-purple-200">2. Refunds</h2>
              <div className="space-y-4">
                <p>Refunds may be initiated only if:</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>The user receives invalid or non-working OTT credentials.</li>
                  <li>The OTT platform access is not activated within the committed timeline (typically 24 hours).</li>
                  <li>The subscription plan purchased is no longer available or cannot be fulfilled.</li>
                </ul>
                <p>In case of any such issues, please raise a support ticket at support@sttribe.com within 48 hours of the transaction.</p>
                <p>All refund requests are subject to verification by our backend team. A final decision will be communicated within 3–5 working days.</p>
                <p>Approved refunds will be processed within 7 working days to the original mode of payment.</p>
              </div>
            </section>

            <section>
              <h2 className="text-xl md:text-2xl font-semibold mb-4 text-purple-200">3. Replacements and Errors</h2>
              <ul className="list-disc pl-6 space-y-2">
                <li>In case of incorrect login credentials or invalid OTT access, we offer a one-time replacement at no extra charge within 48 hours of the initial access.</li>
                <li>If the user continues to experience issues, a refund or replacement decision will be made after internal verification.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl md:text-2xl font-semibold mb-4 text-purple-200">4. Disclaimers</h2>
              <ul className="list-disc pl-6 space-y-2">
                <li>Sttribe acts as a facilitator between users and OTT providers via licensed methods (coupons, backend activations, etc.).</li>
                <li>We are not responsible for limitations imposed by OTT platforms (device limits, geo-restrictions, content restrictions).</li>
                <li>Refunds are not provided for dissatisfaction due to content library or OTT platform policies.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl md:text-2xl font-semibold mb-4 text-purple-200">5. Contact Us</h2>
              <p>
                If you have any questions or concerns related to cancellations or refunds, please contact:
                <br />
                📧 Email: support@sttribe.com
              </p>
              <p className="mt-4">
                By purchasing on Sttribe, you agree to abide by this Cancellation and Refund Policy.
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