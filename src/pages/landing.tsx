import { useState } from "react";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { useAuth } from "../hooks/useAuth";
import { AuthDialog } from "../components/auth-dialog";
import { Link } from "wouter";
import sttribeLogo from "../attached_assets/2543_090525_Sttribe_HP-PNG-01.png"

export default function Landing() {
  const [showAuthDialog, setShowAuthDialog] = useState(false);

  const handleSignIn = () => {
    setShowAuthDialog(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-green-900 relative overflow-hidden">
      {/* OTT-Themed Animated Background */}
      <div className="absolute inset-0 opacity-30">
        {/* Floating Streaming Icons */}
        <div className="absolute top-20 left-10 w-32 h-32 bg-red-600 rounded-2xl flex items-center justify-center animate-bounce" style={{animationDelay: '0s', animationDuration: '3s'}}>
          <i className="fab fa-netflix text-white text-4xl"></i>
        </div>
        <div className="absolute top-40 right-20 w-28 h-28 bg-blue-600 rounded-2xl flex items-center justify-center animate-bounce" style={{animationDelay: '1s', animationDuration: '4s'}}>
          <i className="fab fa-amazon text-white text-3xl"></i>
        </div>
        <div className="absolute bottom-32 left-20 w-24 h-24 bg-blue-700 rounded-2xl flex items-center justify-center animate-bounce" style={{animationDelay: '2s', animationDuration: '3.5s'}}>
          <i className="fas fa-castle text-white text-2xl"></i>
        </div>
        <div className="absolute top-60 left-1/2 w-30 h-30 bg-green-500 rounded-2xl flex items-center justify-center animate-bounce" style={{animationDelay: '0.5s', animationDuration: '4.5s'}}>
          <i className="fab fa-spotify text-white text-3xl"></i>
        </div>
        <div className="absolute bottom-20 right-32 w-26 h-26 bg-gray-800 rounded-2xl flex items-center justify-center animate-bounce" style={{animationDelay: '1.5s', animationDuration: '3.8s'}}>
          <i className="fab fa-apple text-white text-2xl"></i>
        </div>
        <div className="absolute top-80 right-10 w-28 h-28 bg-purple-600 rounded-2xl flex items-center justify-center animate-bounce" style={{animationDelay: '2.5s', animationDuration: '4.2s'}}>
          <i className="fas fa-play-circle text-white text-3xl"></i>
        </div>
        
        {/* Streaming-themed gradient overlay */}
        <div className="absolute top-10 right-1/4 w-48 h-48 bg-gradient-to-r from-red-500/20 to-transparent rounded-full filter blur-2xl animate-pulse"></div>
        <div className="absolute bottom-10 left-1/4 w-56 h-56 bg-gradient-to-r from-blue-500/20 to-transparent rounded-full filter blur-2xl animate-pulse delay-1000"></div>
      </div>
      {/* Navigation */}
      <nav className="bg-white/95 backdrop-blur-md shadow-lg border-b border-white/20 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-24 py-4">
            <div className="flex items-center">
              <img 
                src="../attached_assets/2543_090525_Sttribe_HP-PNG-01.png" 
                alt="Sttribe Logo" 
                className="h-20 w-auto drop-shadow-lg"
              />
            </div>
            <Button onClick={handleSignIn} className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold px-8 py-3 text-lg shadow-lg">
              Sign In
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10">
        <div className="text-center mb-20">
          <h1 className="text-6xl font-bold text-white mb-6 leading-tight">
            The Future of 
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-pink-400 to-cyan-400"> Streaming Together</span>
          </h1>
          <p className="text-2xl text-white/90 mb-12 max-w-4xl mx-auto leading-relaxed">
            Two powerful ways to revolutionize your streaming experience. Choose your path and start saving today.
          </p>
        </div>

        {/* Dual Pathway Options with Clear Differentiation */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-20">
          {/* PATH 1: BUY NEW - Completely Different Visual Style */}
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 via-green-500 to-teal-600 rounded-3xl blur-lg opacity-60 group-hover:opacity-80 transition-opacity"></div>
            <Card className="relative bg-white/95 backdrop-blur-sm border-0 rounded-3xl shadow-2xl transform group-hover:scale-105 transition-all duration-300 cursor-pointer overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-green-400 to-transparent rounded-full -mr-16 -mt-16"></div>
              <CardContent className="p-10 text-center relative">
                {/* Different Icon Style */}
                <div className="w-24 h-24 bg-gradient-to-tr from-emerald-500 via-green-500 to-teal-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg transform rotate-3">
                  <i className="fas fa-plus-circle text-white text-3xl"></i>
                </div>
                <div className="bg-green-100 text-green-800 text-xs font-bold px-3 py-1 rounded-full inline-block mb-4">
                  <i className="fas fa-credit-card mr-1"></i> DIRECT PURCHASE
                </div>
                <h2 className="text-3xl font-bold text-gray-900 mb-4">Buy Fresh Subscriptions</h2>
                <p className="text-lg text-gray-700 mb-6 leading-relaxed">
                  <strong>Get brand new accounts</strong> directly from streaming platforms. Perfect for families starting fresh!
                </p>
                <div className="bg-green-50 rounded-xl p-4 mb-6">
                  <h4 className="font-semibold text-green-800 mb-2">✨ What You Get:</h4>
                  <ul className="text-left space-y-2 text-green-700">
                    <li className="flex items-center gap-2">
                      <i className="fas fa-lightning-bolt text-green-600"></i>
                      Pick multiple platforms in one go
                    </li>
                    <li className="flex items-center gap-2">
                      <i className="fas fa-magic text-green-600"></i>
                      Auto-split costs across your tribe
                    </li>
                    <li className="flex items-center gap-2">
                      <i className="fas fa-rocket text-green-600"></i>
                      Instant fresh credentials delivered
                    </li>
                    <li className="flex items-center gap-2">
                      <i className="fas fa-crown text-green-600"></i>
                      Full premium features unlocked
                    </li>
                  </ul>
                </div>
                <Button 
                  onClick={handleSignIn}
                  className="w-full bg-gradient-to-r from-emerald-500 via-green-500 to-teal-500 hover:from-emerald-600 hover:via-green-600 hover:to-teal-600 text-white px-8 py-4 rounded-xl font-bold text-lg shadow-lg transform hover:-translate-y-1 transition-all"
                >
                  🚀 Start Fresh Journey
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* PATH 2: SPLIT EXISTING - Completely Different Visual Style */}
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-400 via-purple-500 to-indigo-600 rounded-3xl blur-lg opacity-60 group-hover:opacity-80 transition-opacity"></div>
            <Card className="relative bg-white/95 backdrop-blur-sm border-0 rounded-3xl shadow-2xl transform group-hover:scale-105 transition-all duration-300 cursor-pointer overflow-hidden">
              <div className="absolute top-0 left-0 w-32 h-32 bg-gradient-to-br from-blue-400 to-transparent rounded-full -ml-16 -mt-16"></div>
              <CardContent className="p-10 text-center relative">
                {/* Different Icon Style */}
                <div className="w-24 h-24 bg-gradient-to-tr from-blue-500 via-purple-500 to-indigo-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                  <i className="fas fa-share-alt text-white text-3xl"></i>
                </div>
                <div className="bg-blue-100 text-blue-800 text-xs font-bold px-3 py-1 rounded-full inline-block mb-4">
                  <i className="fas fa-handshake mr-1"></i> COST SHARING
                </div>
                <h2 className="text-3xl font-bold text-gray-900 mb-4">Share Existing Bills</h2>
                <p className="text-lg text-gray-700 mb-6 leading-relaxed">
                  <strong>Already paying alone?</strong> Bring your family & friends to split the cost and save big!
                </p>
                <div className="bg-blue-50 rounded-xl p-4 mb-6">
                  <h4 className="font-semibold text-blue-800 mb-2">💰 How You Save:</h4>
                  <ul className="text-left space-y-2 text-blue-700">
                    <li className="flex items-center gap-2">
                      <i className="fas fa-plus-circle text-blue-600"></i>
                      Add your current subscriptions
                    </li>
                    <li className="flex items-center gap-2">
                      <i className="fas fa-user-friends text-blue-600"></i>
                      Invite tribe members instantly
                    </li>
                    <li className="flex items-center gap-2">
                      <i className="fas fa-shield-alt text-blue-600"></i>
                      Secure credential protection
                    </li>
                    <li className="flex items-center gap-2">
                      <i className="fas fa-piggy-bank text-blue-600"></i>
                      Save up to 75% monthly
                    </li>
                  </ul>
                </div>
                <Button 
                  onClick={handleSignIn}
                  className="w-full bg-gradient-to-r from-blue-500 via-purple-500 to-indigo-500 hover:from-blue-600 hover:via-purple-600 hover:to-indigo-600 text-white px-8 py-4 rounded-xl font-bold text-lg shadow-lg transform hover:-translate-y-1 transition-all"
                >
                  💰 Start Saving Now
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Interactive How-To Guide */}
        <div className="bg-gradient-to-br from-white/95 via-blue-50/90 to-purple-50/90 backdrop-blur-md rounded-3xl shadow-2xl p-12 mb-20 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-500 via-purple-500 to-green-500"></div>
          {/* Enhanced Interactive Background Elements */}
          <div className="absolute inset-0 opacity-10">
            {/* Floating Streaming Icons with Animations */}
            <div className="absolute top-10 right-10 w-16 h-16 bg-gradient-to-r from-red-500 to-red-600 rounded-lg flex items-center justify-center animate-pulse shadow-lg">
              <i className="fab fa-netflix text-white text-xl"></i>
            </div>
            <div className="absolute bottom-10 left-10 w-14 h-14 bg-gradient-to-r from-green-500 to-green-600 rounded-full flex items-center justify-center animate-bounce shadow-lg" style={{animationDelay: '1s'}}>
              <i className="fas fa-dollar-sign text-white text-lg"></i>
            </div>
            <div className="absolute top-1/2 right-20 w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center animate-pulse shadow-lg" style={{animationDelay: '0.5s'}}>
              <i className="fab fa-amazon text-white text-sm"></i>
            </div>
            <div className="absolute bottom-1/4 right-1/4 w-10 h-10 bg-gradient-to-r from-purple-500 to-purple-600 rounded-full flex items-center justify-center animate-bounce shadow-lg" style={{animationDelay: '1.5s'}}>
              <i className="fas fa-play-circle text-white text-sm"></i>
            </div>
            <div className="absolute top-1/4 left-1/4 w-12 h-12 bg-gradient-to-r from-blue-700 to-blue-800 rounded-lg flex items-center justify-center animate-pulse shadow-lg" style={{animationDelay: '2s'}}>
              <i className="fas fa-castle text-white text-sm"></i>
            </div>
            <div className="absolute top-20 left-20 w-14 h-14 bg-gradient-to-r from-gray-700 to-gray-800 rounded-full flex items-center justify-center animate-bounce shadow-lg" style={{animationDelay: '0.8s'}}>
              <i className="fab fa-apple text-white text-lg"></i>
            </div>
            <div className="absolute bottom-20 right-10 w-16 h-16 bg-gradient-to-r from-green-400 to-green-500 rounded-lg flex items-center justify-center animate-pulse shadow-lg" style={{animationDelay: '1.2s'}}>
              <i className="fab fa-spotify text-white text-xl"></i>
            </div>
            <div className="absolute top-32 right-32 w-10 h-10 bg-gradient-to-r from-orange-500 to-orange-600 rounded-full flex items-center justify-center animate-bounce shadow-lg" style={{animationDelay: '0.3s'}}>
              <i className="fas fa-tv text-white text-xs"></i>
            </div>
            
            {/* Floating Connection Lines */}
            <div className="absolute top-1/3 left-1/3 w-20 h-0.5 bg-gradient-to-r from-blue-300 to-transparent rotate-45 animate-pulse"></div>
            <div className="absolute bottom-1/3 right-1/3 w-16 h-0.5 bg-gradient-to-r from-green-300 to-transparent -rotate-45 animate-pulse" style={{animationDelay: '1s'}}></div>
            <div className="absolute top-1/2 left-1/2 w-24 h-0.5 bg-gradient-to-r from-purple-300 to-transparent rotate-12 animate-pulse" style={{animationDelay: '2s'}}></div>
          </div>
          <h2 className="text-5xl font-bold text-center text-gray-900 mb-4">
            Master <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">Sttribe</span> in Minutes
          </h2>
          <p className="text-center text-xl text-gray-600 mb-16">
            Your complete guide to becoming a streaming savings expert
          </p>
          
          {/* Interactive Steps */}
          <div className="space-y-16">
            {/* Step 1: Create Tribe */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <div className="order-2 lg:order-1">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg">
                    <span className="text-white font-bold text-2xl">1</span>
                  </div>
                  <h3 className="text-3xl font-bold text-gray-900">Build Your Streaming Tribe</h3>
                </div>
                <div className="space-y-4 text-lg text-gray-700">
                  <p className="leading-relaxed">
                    <strong>Create your family circle:</strong> Name your tribe (e.g., "Smith Family", "College Roommates") and set up your group identity.
                  </p>
                  <div className="bg-purple-50 rounded-xl p-4">
                    <h4 className="font-semibold text-purple-800 mb-2">💡 Pro Tips:</h4>
                    <ul className="space-y-1 text-purple-700">
                      <li>• Invite via email, phone, or share tribe codes</li>
                      <li>• Set tribe rules and payment preferences</li>
                      <li>• Add a fun tribe avatar and description</li>
                    </ul>
                  </div>
                </div>
              </div>
              <div className="order-1 lg:order-2 bg-gradient-to-br from-purple-100 to-pink-100 rounded-2xl p-8 text-center">
                <i className="fas fa-users text-6xl text-purple-600 mb-4"></i>
                <div className="text-sm text-purple-700">
                  <div className="font-semibold">Average Tribe Size</div>
                  <div className="text-2xl font-bold">4-6 Members</div>
                </div>
              </div>
            </div>

            {/* Step 2: Choose Strategy */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <div className="bg-gradient-to-br from-blue-100 to-cyan-100 rounded-2xl p-8 text-center">
                <i className="fas fa-route text-6xl text-blue-600 mb-4"></i>
                <div className="text-sm text-blue-700">
                  <div className="font-semibold">Success Rate</div>
                  <div className="text-2xl font-bold">95%+ Savings</div>
                </div>
              </div>
              <div>
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center shadow-lg">
                    <span className="text-white font-bold text-2xl">2</span>
                  </div>
                  <h3 className="text-3xl font-bold text-gray-900">Find Your Perfect Match</h3>
                </div>
                <div className="space-y-4 text-lg text-gray-700">
                  <p className="leading-relaxed">
                    <strong>Two winning approaches:</strong> Start fresh with new accounts or share your existing subscriptions - both paths lead to massive savings.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-green-50 rounded-xl p-4">
                      <h4 className="font-semibold text-green-800 mb-2">🛒 Fresh Purchase</h4>
                      <p className="text-green-700 text-sm">
                        Perfect for new families or those wanting multiple platforms at once
                      </p>
                    </div>
                    <div className="bg-blue-50 rounded-xl p-4">
                      <h4 className="font-semibold text-blue-800 mb-2">🤝 Cost Sharing</h4>
                      <p className="text-blue-700 text-sm">
                        Ideal if you already have subscriptions you want to share
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Step 3: Smart Splitting */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <div className="order-2 lg:order-1">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center shadow-lg">
                    <span className="text-white font-bold text-2xl">3</span>
                  </div>
                  <h3 className="text-3xl font-bold text-gray-900">Smart Cost Splitting</h3>
                </div>
                <div className="space-y-4 text-lg text-gray-700">
                  <p className="leading-relaxed">
                    <strong>Intelligent payment distribution:</strong> Our advanced splitting system ensures everyone pays fairly based on your chosen method.
                  </p>
                  <div className="bg-green-50 rounded-xl p-4">
                    <h4 className="font-semibold text-green-800 mb-2">⚡ Split Options:</h4>
                    <ul className="space-y-1 text-green-700">
                      <li>• <strong>Equal Split:</strong> Everyone pays the same amount</li>
                      <li>• <strong>Custom Amounts:</strong> Set specific amounts per member</li>
                      <li>• <strong>Percentage Based:</strong> Split by percentage shares</li>
                    </ul>
                  </div>
                </div>
              </div>
              <div className="order-1 lg:order-2 bg-gradient-to-br from-green-100 to-emerald-100 rounded-2xl p-8 text-center">
                <i className="fas fa-calculator text-6xl text-green-600 mb-4"></i>
                <div className="text-sm text-green-700">
                  <div className="font-semibold">Average Monthly Savings</div>
                  <div className="text-2xl font-bold">₹4,200-₹12,000</div>
                </div>
              </div>
            </div>

            {/* Step 4: Secure Access */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <div className="bg-gradient-to-br from-yellow-100 to-orange-100 rounded-2xl p-8 text-center">
                <i className="fas fa-shield-alt text-6xl text-yellow-600 mb-4"></i>
                <div className="text-sm text-yellow-700">
                  <div className="font-semibold">Security Level</div>
                  <div className="text-2xl font-bold">Bank Grade</div>
                </div>
              </div>
              <div>
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-2xl flex items-center justify-center shadow-lg">
                    <span className="text-white font-bold text-2xl">4</span>
                  </div>
                  <h3 className="text-3xl font-bold text-gray-900">Secure Access & Enjoyment</h3>
                </div>
                <div className="space-y-4 text-lg text-gray-700">
                  <p className="leading-relaxed">
                    <strong>Payment-verified access:</strong> Credentials are shared only after payment verification, ensuring everyone contributes fairly while maintaining security.
                  </p>
                  <div className="bg-yellow-50 rounded-xl p-4">
                    <h4 className="font-semibold text-yellow-800 mb-2">🔐 What's Protected:</h4>
                    <ul className="space-y-1 text-yellow-700">
                      <li>• Encrypted credential storage</li>
                      <li>• Payment verification required</li>
                      <li>• Automatic access revocation for non-payment</li>
                      <li>• Real-time tribe communication and updates</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Supported Platforms Showcase */}
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-white mb-8">
            Works with <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-pink-400">All Major Platforms</span>
          </h2>
          {/* Straight Moving Platform Logos */}
          <div className="relative w-full h-32 mx-auto overflow-hidden">
            <div className="flex items-center justify-center space-x-8 animate-pulse">
              {/* Netflix */}
              <div className="group flex flex-col items-center">
                <div className="w-20 h-20 bg-black rounded-2xl flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform animate-bounce relative overflow-hidden" style={{animationDelay: '0s', animationDuration: '2s'}}>
                  <div className="text-red-600 font-bold text-lg tracking-tight">NETFLIX</div>
                </div>
                <p className="text-white/90 text-sm mt-2 text-center font-medium">Netflix</p>
              </div>
              
              {/* Amazon Prime */}
              <div className="group flex flex-col items-center">
                <div className="w-20 h-20 bg-gray-900 rounded-2xl flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform animate-bounce" style={{animationDelay: '0.3s', animationDuration: '2.2s'}}>
                  <div className="text-center">
                    <div className="text-white font-bold text-xs">prime</div>
                    <div className="text-blue-400 font-bold text-xs">video</div>
                  </div>
                </div>
                <p className="text-white/90 text-sm mt-2 text-center font-medium">Prime Video</p>
              </div>
              
              {/* Disney+ */}
              <div className="group flex flex-col items-center">
                <div className="w-20 h-20 bg-gradient-to-r from-blue-800 to-blue-900 rounded-2xl flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform animate-bounce" style={{animationDelay: '0.6s', animationDuration: '2.4s'}}>
                  <div className="text-white font-bold text-lg">Disney+</div>
                </div>
                <p className="text-white/90 text-sm mt-2 text-center font-medium">Disney+</p>
              </div>
              
              {/* Spotify */}
              <div className="group flex flex-col items-center">
                <div className="w-20 h-20 bg-black rounded-2xl flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform animate-bounce" style={{animationDelay: '0.9s', animationDuration: '2.6s'}}>
                  <div className="text-green-500 font-bold text-sm">Spotify</div>
                </div>
                <p className="text-white/90 text-sm mt-2 text-center font-medium">Spotify</p>
              </div>
              
              {/* Apple TV+ */}
              <div className="group flex flex-col items-center">
                <div className="w-20 h-20 bg-black rounded-2xl flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform animate-bounce" style={{animationDelay: '1.2s', animationDuration: '2.8s'}}>
                  <div className="text-center">
                    <div className="text-white font-bold text-xs">📺 tv+</div>
                  </div>
                </div>
                <p className="text-white/90 text-sm mt-2 text-center font-medium">Apple TV+</p>
              </div>
              
              {/* HBO Max */}
              <div className="group flex flex-col items-center">
                <div className="w-20 h-20 bg-purple-700 rounded-2xl flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform animate-bounce" style={{animationDelay: '1.5s', animationDuration: '3s'}}>
                  <div className="text-white font-bold text-sm text-center">
                    <div>HBO</div>
                    <div className="text-xs">MAX</div>
                  </div>
                </div>
                <p className="text-white/90 text-sm mt-2 text-center font-medium">HBO Max</p>
              </div>
            </div>
          </div>
        </div>

        {/* Final CTA - No Repetition */}
        <div className="text-center">
          <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl p-12 max-w-4xl mx-auto relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-green-500/10"></div>
            <div className="relative">
              <h3 className="text-4xl font-bold text-gray-900 mb-6">
                Ready to Transform Your
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-green-600"> Streaming Experience?</span>
              </h3>
              <p className="text-xl text-gray-600 mb-8 leading-relaxed">
                Join thousands of families already saving <strong>₹4,200-₹12,000</strong> on streaming costs while enjoying more content than ever before.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <Button 
                  onClick={handleSignIn}
                  className="bg-gradient-to-r from-blue-600 via-purple-600 to-green-600 hover:from-blue-700 hover:via-purple-700 hover:to-green-700 text-white px-12 py-4 rounded-xl font-bold text-lg shadow-lg transform hover:-translate-y-1 transition-all"
                >
                  🚀 Start Your Sttribe Journey
                </Button>
                <Button 
                  onClick={() => {
                    localStorage.setItem('demo_user', 'true');
                    window.location.reload();
                  }}
                  variant="outline"
                  className="border-white/30 text-white hover:bg-white/10 px-8 py-4 rounded-xl font-semibold text-lg"
                >
                  Demo Access
                </Button>
              </div>
              <p className="text-sm text-gray-500 mt-6">
                ✨ Free to join • No hidden fees • Cancel anytime
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-black/20 backdrop-blur-md border-t border-white/10 mt-20">
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Company Info */}
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center space-x-2 mb-4">
                <img 
                  src="https://via.placeholder.com/100x40"
                  alt="Sttribe Logo" 
                  className="w-10 h-10"
                />
                <span className="text-white font-bold text-xl">Sttribe</span>
              </div>
              <p className="text-white/70 text-sm mb-4 max-w-md">
                The future of streaming. Share subscriptions, split costs, and discover amazing content 
                with your tribe. Transform how you experience digital entertainment.
              </p>
              <div className="flex space-x-4">
                <a href="#" className="text-white/60 hover:text-white transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/>
                  </svg>
                </a>
                <a href="#" className="text-white/60 hover:text-white transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M22.46 6c-.77.35-1.6.58-2.46.69.88-.53 1.56-1.37 1.88-2.38-.83.5-1.75.85-2.72 1.05C18.37 4.5 17.26 4 16 4c-2.35 0-4.27 1.92-4.27 4.29 0 .34.04.67.11.98C8.28 9.09 5.11 7.38 3 4.79c-.37.63-.58 1.37-.58 2.15 0 1.49.75 2.81 1.91 3.56-.71 0-1.37-.2-1.95-.5v.03c0 2.08 1.48 3.82 3.44 4.21a4.22 4.22 0 0 1-1.93.07 4.28 4.28 0 0 0 4 2.98 8.521 8.521 0 0 1-5.33 1.84c-.34 0-.68-.02-1.02-.06C3.44 20.29 5.7 21 8.12 21 16 21 20.33 14.46 20.33 8.79c0-.19 0-.37-.01-.56.84-.6 1.56-1.36 2.14-2.23z"/>
                  </svg>
                </a>
                <a href="#" className="text-white/60 hover:text-white transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.174-.105-.949-.199-2.403.041-3.439.219-.937 1.219-5.175 1.219-5.175s-.31-.62-.31-1.538c0-1.441.833-2.515 1.871-2.515.883 0 1.309.662 1.309 1.456 0 .887-.565 2.212-.857 3.434-.244 1.031.517 1.871 1.532 1.871 1.84 0 3.055-2.366 3.055-5.202 0-2.144-1.447-3.739-4.133-3.739-3.055 0-4.916 2.251-4.916 4.841 0 .883.307 1.508.788 1.998.219.257.219.48.153.74-.041.179-.153.612-.196.783-.061.257-.307.349-.565.257-1.532-.612-2.318-2.122-2.318-3.854 0-2.815 2.402-6.193 7.164-6.193 3.739 0 6.226 2.439 6.226 5.681 0 3.9-2.177 6.848-5.344 6.848-1.072 0-2.082-.609-2.426-1.309l-.652 2.73c-.219.915-.767 1.804-1.199 2.426C9.744 23.741 10.845 24 12.017 24c6.624 0 11.99-5.367 11.99-11.988C24.007 5.367 18.641.001 12.017.001z"/>
                  </svg>
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="text-white font-semibold mb-4">Quick Links</h3>
              <ul className="space-y-2">
                <li><a href="#features" className="text-white/60 hover:text-white transition-colors text-sm">Features</a></li>
                <li><a href="#how-it-works" className="text-white/60 hover:text-white transition-colors text-sm">How It Works</a></li>
                <li><a href="#platforms" className="text-white/60 hover:text-white transition-colors text-sm">Supported Platforms</a></li>
                <li><a href="#" className="text-white/60 hover:text-white transition-colors text-sm">Contact</a></li>
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h3 className="text-white font-semibold mb-4">Legal</h3>
              <ul className="space-y-2">
                <li><Link href="/privacy_policy" className="text-white/60 hover:text-white transition-colors text-sm">Privacy Policy</Link></li>
                <li><Link href="/T&C" className="text-white/60 hover:text-white transition-colors text-sm">Terms & Conditions</Link></li>
                <li><Link href="/refund_policy" className="text-white/60 hover:text-white transition-colors text-sm">Refund Policy</Link></li>
                <li><a href="#" className="text-white/60 hover:text-white transition-colors text-sm">Support</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-white/10 mt-8 pt-8 text-center">
            <p className="text-white/50 text-sm">
              © 2025 Sttribe by Ebirtts Technologies Private Limited. All rights reserved. Made with ❤️ for the streaming community.
            </p>
          </div>
        </div>
      </footer>

      {/* Authentication Dialog */}
      <AuthDialog 
        open={showAuthDialog} 
        onOpenChange={setShowAuthDialog} 
      />
    </div>
  );
}
