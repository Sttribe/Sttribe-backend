import sttribeLogo from "../attached_assets/2543_090525_Sttribe_HP-PNG-01.png";

export function Footer() {
  return (
    <footer className="bg-slate-900 py-8 border-t border-cyan-500/30">
      <div className="max-w-7xl mx-auto px-6">
        {/* Footer Cards Layout */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Brand Card */}
          <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
            <div className="flex items-center gap-3 mb-4">
              <img src={sttribeLogo} alt="Sttribe Logo" className="h-20 w-auto" />
              <span className="text-white font-semibold">Sttribe</span>
            </div>
            <p className="text-slate-300 text-sm">
              Share subscriptions, split costs, and discover amazing content with your tribe. India’s cleanest, easiest, and most transparent cost sharing experience.
            </p>
          </div>

          {/* Links Card */}
          <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
            <h4 className="text-cyan-300 font-semibold mb-4">Quick Links</h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <ul className="space-y-2">
                  <li><a href="#" className="text-slate-400 hover:text-cyan-300 text-sm transition-colors">Features</a></li>
                  <li><a href="#" className="text-slate-400 hover:text-cyan-300 text-sm transition-colors">Platforms</a></li>
                  <li><a href="#" className="text-slate-400 hover:text-cyan-300 text-sm transition-colors">Pricing</a></li>
                </ul>
              </div>
              <div>
                <ul className="space-y-2">
                  <li><a href="/privacy_policy" className="text-slate-400 hover:text-cyan-300 text-sm transition-colors">Privacy Policy</a></li>
                  <li><a href="/T&C" className="text-slate-400 hover:text-cyan-300 text-sm transition-colors">Terms & Conditions</a></li>
                  <li><a href="#" className="text-slate-400 hover:text-cyan-300 text-sm transition-colors">Support</a></li>
                </ul>
              </div>
            </div>
          </div>

          {/* Contact Card */}
          <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
            <h4 className="text-cyan-300 font-semibold mb-4">Our Social Presence</h4>
            <div className="flex gap-3 mb-4">
              <a href="https://www.linkedin.com/company/sttribe/" target="_blank" rel="noopener noreferrer" className="w-8 h-8 bg-slate-700 rounded flex items-center justify-center hover:bg-cyan-500 transition-colors">
                <i className="fab fa-linkedin text-white text-xs"></i>
              </a>
              <a href="https://www.instagram.com/sttribe.official/" target="_blank" rel="noopener noreferrer" className="w-8 h-8 bg-slate-700 rounded flex items-center justify-center hover:bg-cyan-500 transition-colors">
                <i className="fab fa-instagram text-white text-xs"></i>
              </a>
              <a href="https://www.facebook.com/p/Sttribe-61576684487232/ " target="_blank" rel="noopener noreferrer" className="w-8 h-8 bg-slate-700 rounded flex items-center justify-center hover:bg-cyan-500 transition-colors">
                <i className="fab fa-facebook text-white text-xs"></i>
              </a>
            </div>
            <p className="text-slate-400 text-xs">support@sttribe.com</p>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="text-center border-t border-slate-800 pt-6">
          <p className="text-slate-500 text-sm">
            © 2025 Sttribe by Ebirtts Technologies Private Limited. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}