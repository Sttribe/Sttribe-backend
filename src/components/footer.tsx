import sttribeLogo from "../attached_assets/2543_090525_Sttribe_HP-PNG-02 (1)_1750138930092.png";

export function Footer() {
  return (
    <footer className="bg-white text-black py-4 mt-8 border-t border-gray-200">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Logo and Description */}
          <div>
            <div className="flex items-center gap-3 mb-3">
              <img 
                src={sttribeLogo} 
                alt="Sttribe Logo" 
                className="h-16 w-auto object-contain"
              />
            </div>
            <p className="text-gray-700 text-xs max-w-md leading-relaxed">
              Share subscriptions, split costs, and discover amazing content with your tribe.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold mb-2 text-black">Quick Links</h4>
            <ul className="space-y-1">
              <li><a href="#" className="text-gray-700 hover:text-blue-500 transition-colors text-xs">Features</a></li>
              <li><a href="#" className="text-gray-700 hover:text-blue-500 transition-colors text-xs">How it Works</a></li>
              <li><a href="#" className="text-gray-700 hover:text-blue-500 transition-colors text-xs">Supported Platforms</a></li>
              <li><a href="#" className="text-gray-700 hover:text-blue-500 transition-colors text-xs">Contact</a></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-sm font-semibold mb-2 text-black">Legal</h4>
            <ul className="space-y-1">
              <li><a href="/privacy_policy" className="text-gray-700 hover:text-blue-500 transition-colors text-xs">Privacy Policy</a></li>
              <li><a href="/T&C" className="text-gray-700 hover:text-blue-500 transition-colors text-xs">Terms & Conditions</a></li>
              <li><a href="/refund_policy" className="text-gray-700 hover:text-blue-500 transition-colors text-xs">Refund Policy</a></li>
              <li><a href="#" className="text-gray-700 hover:text-blue-500 transition-colors text-xs">Support</a></li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-200 mt-3 pt-2 text-center">
          <p className="text-gray-700 text-xs">
            © 2025 Sttribe by Ebirtts Technologies Private Limited. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}