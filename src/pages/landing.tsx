import { useState } from "react";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import sttribeLogo from "../attached_assets/2543_090525_Sttribe_HP-PNG-01.png";
import img1 from "../attached_assets/heroImg1.jpg";
import img2 from "../attached_assets/heroImg2.jpg";
import { Link } from "wouter";
import { AuthDialog } from "../components/auth-dialog";
import { CheckCircle, CreditCard, PlayCircle, ShieldCheck, Users, Zap } from "lucide-react";
import vedioGif from '../attached_assets/StepsVideoo.mp4'

export default function Landing() {
    const [showAuthDialog, setShowAuthDialog] = useState(false);

    const handleSignIn = () => setShowAuthDialog(true);
    const features = [
        {
            icon: <Users className="w-6 h-6 text-pink-400" />,
            title: "Pick multiple platforms",
            desc: "Choose Netflix, Prime, Spotify & more — all in one go."
        },
        {
            icon: <Zap className="w-6 h-6 text-yellow-400" />,
            title: "Auto-split costs",
            desc: "Smartly divide subscription costs across your tribe."
        },
        {
            icon: <ShieldCheck className="w-6 h-6 text-green-400" />,
            title: "Fresh credentials",
            desc: "Instant new login details whenever renewals happen."
        },
        {
            icon: <PlayCircle className="w-6 h-6 text-blue-400" />,
            title: "Full premium access",
            desc: "Unlock all premium features, without restrictions."
        },
        {
            icon: <CreditCard className="w-6 h-6 text-purple-400" />,
            title: "💰 How You Save",
            desc: "Add your subscriptions, invite your tribe, and split costs."
        },
        {
            icon: <CheckCircle className="w-6 h-6 text-orange-400" />,
            title: "Up to 75% savings",
            desc: "Secure credential protection and big monthly savings."
        },
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-blue-900 text-white overflow-hidden">

            {/* Navbar */}
            <nav className="bg-gradient-to-r from-blue-950 via-indigo-900 to-slate-900 shadow-2xl border-b border-cyan-500/20 fixed top-0 w-full z-50 backdrop-blur-lg">
                <div className="max-w-7xl mx-auto flex justify-between items-center px-6">
                    <img src={sttribeLogo} alt="Sttribe Logo" className="h-24" />
                    <Button
                        onClick={handleSignIn}
                        className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white px-8 py-3 rounded-xl shadow-lg border-0 font-semibold transition-all duration-300"
                    >
                        Sign In
                    </Button>
                </div>
            </nav>
            <div className="absolute inset-0 opacity-30 top-28 pointer-events-none">
                {/* Floating Streaming Icons */}
                <div
                    className="absolute top-20 left-10 w-28 h-28 bg-red-600 rounded-2xl flex items-center justify-center animate-bounce"
                    style={{ animationDelay: "0s", animationDuration: "3s" }}
                >
                    <i className="fab fa-youtube text-white text-5xl"></i>
                </div>

                <div
                    className="absolute top-10 right-40 w-24 h-24 bg-blue-600 rounded-2xl flex items-center justify-center animate-bounce"
                    style={{ animationDelay: "1s", animationDuration: "4s" }}
                >
                    <i className="fab fa-amazon text-white text-3xl"></i>
                </div>

                <div
                    className="absolute top-80 left-36 w-24 h-24 bg-blue-700 rounded-2xl flex items-center justify-center animate-bounce"
                    style={{ animationDelay: "2s", animationDuration: "3.5s" }}
                >
                    <div className="text-white font-bold text-lg">Disney+</div>
                </div>

                <div
                    className="absolute top-1/2 left-1/4 w-24 h-24 bg-green-500 rounded-2xl flex items-center justify-center animate-bounce"
                    style={{ animationDelay: "0.5s", animationDuration: "4.5s" }}
                >
                    <i className="fab fa-spotify text-white text-3xl"></i>
                </div>

                <div
                    className="absolute top-56 right-72 w-20 h-20 bg-gray-800 rounded-2xl flex items-center justify-center animate-bounce"
                    style={{ animationDelay: "1.5s", animationDuration: "3.8s" }}
                >
                    <i className="fab fa-apple text-white text-2xl"></i>
                </div>

                <div
                    className="absolute top-72 right-10 w-24 h-24 bg-purple-600 rounded-2xl flex items-center justify-center animate-bounce"
                    style={{ animationDelay: "2.5s", animationDuration: "4.2s" }}
                >
                    <i className="fas fa-play-circle text-white text-3xl"></i>
                </div>

                <div
                    className="absolute top-40 right-2/3 w-20 h-20 bg-red-500 rounded-2xl flex items-center justify-center animate-bounce"
                    style={{ animationDelay: "3s", animationDuration: "4s" }}
                >
                    <i className="fab fa-youtube text-white text-2xl"></i>
                </div>

                <div
                    className="absolute bottom-22 right-1/4 w-20 h-20 bg-green-700 rounded-2xl flex items-center justify-center animate-bounce"
                    style={{ animationDelay: "2s", animationDuration: "3.6s" }}
                >
                    <div className="text-center">
                        <div className="text-white font-bold text-xs">prime</div>
                        <div className="text-blue-400 font-bold text-xs">video</div>
                    </div>
                </div>

                {/* Streaming-themed gradient overlays */}
                {/* <div className="absolute top-10 right-1/4 w-48 h-48 bg-gradient-to-r from-red-500/20 to-transparent rounded-full filter blur-2xl animate-pulse"></div>
                <div className="absolute bottom-10 left-1/4 w-56 h-56 bg-gradient-to-r from-blue-500/20 to-transparent rounded-full filter blur-2xl animate-pulse delay-1000"></div> */}
            </div>

            {/* Hero Section */}
            <section className="relative h-[85vh] flex flex-col items-center justify-center text-center px-6">
                {/* Background image */}
                <div className="absolute inset-0">
                    {/* <div className="absolute inset-0 bg-black/60"></div> */}
                </div>

                {/* Content */}
                <div className="relative z-10 max-w-3xl">
                    <h1 className="text-5xl md:text-6xl font-extrabold leading-tight mb-6">
                        Watch The <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-pink-400 to-cyan-400">
                            OTTs at 70% off
                        </span>
                    </h1>
                    <p className="text-lg md:text-2xl text-white/80 max-w-2xl mx-auto mb-8">
                        Save more. Stream smarter. Share securely with your tribe.
                    </p>
                    <div className="flex justify-center gap-4">
                        <Button
                            onClick={handleSignIn}
                            className="bg-gradient-to-r from-green-500 to-emerald-600 text-white text-lg px-8 py-4 rounded-xl shadow-xl"
                        >
                            Get Started
                        </Button>
                    </div>
                </div>
                <div className="text-center mb-10 mt-10">
                    <h2 className="text-4xl font-bold text-white mb-8">
                        Works with <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-pink-400">All Platforms</span>
                    </h2>
                    {/* Straight Moving Platform Logos */}
                    <div className="relative w-full h-32 mx-auto overflow-hidden">
                        <div className="flex items-center justify-center space-x-8 animate-pulse">
                            {/* Netflix */}
                            <div className="group flex flex-col items-center mt-5">
                                <div className="w-20 h-20 bg-black rounded-2xl flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform animate-bounce relative overflow-hidden" style={{ animationDelay: '0s', animationDuration: '2s' }}>
                                    <div className="text-red-600 font-bold text-lg tracking-tight">NETFLIX</div>
                                </div>
                                <p className="text-white/90 text-sm mt-2 text-center font-medium">Netflix</p>
                            </div>

                            {/* Amazon Prime */}
                            <div className="group flex flex-col items-center mt-5">
                                <div className="w-20 h-20 bg-gray-900 rounded-2xl flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform animate-bounce" style={{ animationDelay: '0.3s', animationDuration: '2.2s' }}>
                                    <div className="text-center">
                                        <div className="text-white font-bold text-xs">prime</div>
                                        <div className="text-blue-400 font-bold text-xs">video</div>
                                    </div>
                                </div>
                                <p className="text-white/90 text-sm mt-2 text-center font-medium">Prime Video</p>
                            </div>

                            {/* Disney+ */}
                            <div className="group flex flex-col items-center mt-5">
                                <div className="w-20 h-20 bg-gradient-to-r from-blue-800 to-blue-900 rounded-2xl flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform animate-bounce" style={{ animationDelay: '0.6s', animationDuration: '2.4s' }}>
                                    <div className="text-white font-bold text-lg">Disney+</div>
                                </div>
                                <p className="text-white/90 text-sm mt-2 text-center font-medium">Disney+</p>
                            </div>

                            {/* Spotify */}
                            <div className="group flex flex-col items-center mt-5">
                                <div className="w-20 h-20 bg-black rounded-2xl flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform animate-bounce" style={{ animationDelay: '0.9s', animationDuration: '2.6s' }}>
                                    <div className="text-green-500 font-bold text-sm">Spotify</div>
                                </div>
                                <p className="text-white/90 text-sm mt-2 text-center font-medium">Spotify</p>
                            </div>

                            {/* Apple TV+ */}
                            <div className="group flex flex-col items-center mt-5">
                                <div className="w-20 h-20 bg-black rounded-2xl flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform animate-bounce" style={{ animationDelay: '1.2s', animationDuration: '2.8s' }}>
                                    <div className="text-center">
                                        <div className="text-white font-bold text-xs">📺 tv+</div>
                                    </div>
                                </div>
                                <p className="text-white/90 text-sm mt-2 text-center font-medium">Apple TV+</p>
                            </div>

                            {/* HBO Max */}
                            <div className="group flex flex-col items-center mt-5">
                                <div className="w-20 h-20 bg-purple-700 rounded-2xl flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform animate-bounce" style={{ animationDelay: '1.5s', animationDuration: '3s' }}>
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
            </section>

            {/* About Section */}
            <section className="relative bg-gradient-to-br from-blue-900 via-purple-900 to-purple-900 text-white py-20 px-6 overflow-hidden">
                {/* Decorative gradients for depth */}
                <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-to-r from-pink-500/20 to-transparent rounded-full blur-3xl"></div>
                <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-r from-cyan-500/20 to-transparent rounded-full blur-3xl"></div>
                {/* <div className="absolute inset-0 bg-black/60"></div> */}

                <div className="relative z-10 max-w-7xl mx-auto grid md:grid-cols-2 gap-12 items-center">
                    {/* Left: Image */}
                    <div className="flex justify-center">
                        <img
                            src={img1}
                            alt="About Sttribe"
                            className="w-[80%] rounded-3xl shadow-2xl border border-white/10"
                        />
                    </div>

                    {/* <div className="absolute inset-0">
                        <div className="absolute inset-0 bg-black/60"></div>
                    </div> */}
                    {/* Right: Content */}
                    <div>
                        <h2 className="text-5xl font-extrabold mb-8">
                            What is{" "}
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-pink-400 to-cyan-400">
                                Sttribe?
                            </span>
                        </h2>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <div className="p-5 bg-white/5 rounded-2xl shadow-lg hover:scale-105 transition">
                                <p className="text-lg">Split subscriptions with your friends & family</p>
                            </div>
                            <div className="p-5 bg-white/5 rounded-2xl shadow-lg hover:scale-105 transition">
                                <p className="text-lg">Save up to 70% every month</p>
                            </div>
                            <div className="p-5 bg-white/5 rounded-2xl shadow-lg hover:scale-105 transition">
                                <p className="text-lg">Access premium platforms at a fraction of the price</p>
                            </div>
                            <div className="p-5 bg-white/5 rounded-2xl shadow-lg hover:scale-105 transition">
                                <p className="text-lg">Manage all subscriptions in one simple app</p>
                            </div>
                            <div className="p-5 bg-white/5 rounded-2xl shadow-lg hover:scale-105 transition">
                                <p className="text-lg">No hidden charges — pay only for what you share</p>
                            </div>
                            <div className="p-5 bg-white/5 rounded-2xl shadow-lg hover:scale-105 transition">
                                <p className="text-lg">Enjoy uninterrupted entertainment, hassle-free renewals</p>
                            </div>
                            <div className="p-5 bg-white/5 rounded-2xl shadow-lg hover:scale-105 transition sm:col-span-2">
                                <p className="text-lg">Perfect for students, families, and binge-watchers</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>


            {/* Features Section */}
            <section className="min-h-screen flex items-center justify-center px-6 bg-gradient-to-br from-purple-900 via-purple-900 to-purple-900 text-gray-100 overflow-hidden">
                <div className="max-w-6xl mx-auto text-center">
                    {/* Features */}
                    <h2 className="text-5xl font-extrabold mb-8">
                        Why Choose{" "}
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-pink-400 to-cyan-400">
                            Sttribe?
                        </span>
                    </h2>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 text-left">
                        {features.map((feature, idx) => (
                            <div
                                key={idx}
                                className="bg-purple-800/50 hover:bg-purple-700/60 transition rounded-2xl p-6 shadow-md"
                            >
                                <div className="mb-3 text-pink-400">{feature.icon}</div>
                                <h4 className="text-xl font-semibold mb-2 text-white">
                                    {feature.title}
                                </h4>
                                <p className="text-gray-300">{feature.desc}</p>
                            </div>
                        ))}
                    </div>

                    {/* CTA */}
                    <div className="mt-12">
                        <button onClick={handleSignIn} className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-semibold px-8 py-3 rounded-full shadow-lg transition">
                            Get Started with Sttribe
                        </button>
                    </div>
                </div>
            </section>



            {/* How It Works Section */}
            <section className="py-20 px-6 bg-gradient-to-br from-purple-900 via-purple-900 to-green-1000 text-white">
                <div className="max-w-6xl mx-auto text-center mb-12">
                    <h2 className="text-5xl font-extrabold mb-8">
                        How It{" "}
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-pink-400 to-cyan-400">
                            Works
                        </span>
                    </h2>
                    <p className="text-gray-300 mt-4">
                        Just 3 simple steps to start saving with <span className="text-pink-400 font-semibold">Sttribe</span>.
                    </p>
                </div>

                <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-around relative gap-12">
                    {/* Timeline */}
                    <div className="max-w-2xl w-full relative">
                        {/* Vertical line for timeline (only on md+) */}
                        <div className="absolute left-1/2 top-0 bottom-0 w-1 bg-gradient-to-b from-pink-500 via-purple-500 to-green-500 hidden md:block"></div>

                        <div className="space-y-12">
                            {[
                                {
                                    step: 1,
                                    title: "Create or Join a Tribe",
                                    desc: "Invite your friends or join existing groups to start saving together.",
                                },
                                {
                                    step: 2,
                                    title: "Pick Your Strategy",
                                    desc: "Choose between buying fresh subscriptions or sharing your current ones.",
                                },
                                {
                                    step: 3,
                                    title: "Enjoy & Save",
                                    desc: "Access all your favorite platforms securely while saving up to 75%.",
                                },
                            ].map((s, i) => (
                                <div
                                    key={i}
                                    className={`md:flex items-center gap-8 relative ${i % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"
                                        }`}
                                >
                                    <div className="md:w-1/2 md:pr-12 md:text-right">
                                        <h3 className="text-2xl font-semibold mb-2 bg-gradient-to-r from-pink-400 to-purple-400 inline-block text-transparent bg-clip-text">
                                            {s.title}
                                        </h3>
                                        <p className="text-gray-300">{s.desc}</p>
                                    </div>

                                    {/* Step number */}
                                    <div className="hidden md:flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-r from-pink-500 to-purple-500 text-white font-bold text-xl shadow-lg z-10">
                                        {s.step}
                                    </div>

                                    <div className="md:w-1/2 md:pl-12"></div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* GIF / Illustration */}
                    <div className="w-full md:w-1/3 flex justify-center">
                        <video
                            src={vedioGif}
                            autoPlay
                            loop
                            muted
                            playsInline
                            className="rounded-2xl shadow-lg w-80 object-contain"
                        />
                    </div>
                </div>

            </section>


            {/* Final CTA */}
            <section className="py-20 text-center relative">
                <div className="absolute inset-0 opacity-30 pointer-events-none">
                    {/* Floating Streaming Icons */}
                    <div
                        className="absolute top-20 left-10 w-28 h-28 bg-red-600 rounded-2xl flex items-center justify-center animate-bounce"
                        style={{ animationDelay: "0s", animationDuration: "3s" }}
                    >
                        <i className="fab fa-youtube text-white text-5xl"></i>
                    </div>

                    <div
                        className="absolute top-28 right-40 w-24 h-24 bg-blue-600 rounded-2xl flex items-center justify-center animate-bounce"
                        style={{ animationDelay: "1s", animationDuration: "4s" }}
                    >
                        <i className="fab fa-amazon text-white text-3xl"></i>
                    </div>

                    <div
                        className="absolute top-80 left-36 w-24 h-24 bg-blue-700 rounded-2xl flex items-center justify-center animate-bounce"
                        style={{ animationDelay: "2s", animationDuration: "3.5s" }}
                    >
                        <div className="text-white font-bold text-lg">Disney+</div>
                    </div>

                    <div
                        className="absolute top-1/2 left-1/4 w-24 h-24 bg-green-500 rounded-2xl flex items-center justify-center animate-bounce"
                        style={{ animationDelay: "0.5s", animationDuration: "4.5s" }}
                    >
                        <i className="fab fa-spotify text-white text-3xl"></i>
                    </div>

                    <div
                        className="absolute top-80 right-1/4 w-20 h-20 bg-gray-800 rounded-2xl flex items-center justify-center animate-bounce"
                        style={{ animationDelay: "1.5s", animationDuration: "3.8s" }}
                    >
                        <i className="fab fa-apple text-white text-2xl"></i>
                    </div>

                    <div
                        className="absolute top-72 right-10 w-24 h-24 bg-purple-600 rounded-2xl flex items-center justify-center animate-bounce"
                        style={{ animationDelay: "2.5s", animationDuration: "4.2s" }}
                    >
                        <i className="fas fa-play-circle text-white text-3xl"></i>
                    </div>

                    <div
                        className="absolute top-72 left-1/2 w-20 h-20 bg-red-500 rounded-2xl flex items-center justify-center animate-bounce"
                        style={{ animationDelay: "3s", animationDuration: "4s" }}
                    >
                        <i className="fab fa-youtube text-white text-2xl"></i>
                    </div>

                    <div
                        className="absolute top-20 right-1/4 w-20 h-20 bg-green-700 rounded-2xl flex items-center justify-center animate-bounce"
                        style={{ animationDelay: "2s", animationDuration: "3.6s" }}
                    >
                        <div className="text-center">
                            <div className="text-white font-bold text-xs">prime</div>
                            <div className="text-blue-400 font-bold text-xs">video</div>
                        </div>
                    </div>

                    {/* Streaming-themed gradient overlays */}
                    {/* <div className="absolute top-10 right-1/4 w-48 h-48 bg-gradient-to-r from-red-500/20 to-transparent rounded-full filter blur-2xl animate-pulse"></div>
                <div className="absolute bottom-10 left-1/4 w-56 h-56 bg-gradient-to-r from-blue-500/20 to-transparent rounded-full filter blur-2xl animate-pulse delay-1000"></div> */}
                </div>
                {/* <div className="absolute inset-0 opacity-20">
                    <img src="/images/cta-bg.jpg" alt="Background" className="w-full h-full object-cover" />
                </div> */}
                <div className="relative z-10">
                    <h2 className="text-4xl font-bold mb-6">Ready to join the tribe?</h2>
                    <p className="text-lg text-white/90 mb-8">
                        Start your journey with Sttribe and unlock smarter streaming.
                    </p>
                    <Button
                        onClick={handleSignIn}
                        className="bg-white text-blue-600 text-lg px-8 py-4 rounded-xl font-bold shadow-xl hover:bg-gray-100"
                    >
                        Join Now
                    </Button>
                </div>

                {/* Footer */}

            </section>
            <footer className="bg-black/20 backdrop-blur-md border-t border-white/10 pl-10 mt-10">
                <div className="container px-4 py-12">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                        {/* Company Info */}
                        <div className="col-span-1 md:col-span-2">
                            <div className="flex items-center space-x-2 mb-4">
                                <img
                                    src={sttribeLogo}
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
                                        <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z" />
                                    </svg>
                                </a>
                                <a href="#" className="text-white/60 hover:text-white transition-colors">
                                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M22.46 6c-.77.35-1.6.58-2.46.69.88-.53 1.56-1.37 1.88-2.38-.83.5-1.75.85-2.72 1.05C18.37 4.5 17.26 4 16 4c-2.35 0-4.27 1.92-4.27 4.29 0 .34.04.67.11.98C8.28 9.09 5.11 7.38 3 4.79c-.37.63-.58 1.37-.58 2.15 0 1.49.75 2.81 1.91 3.56-.71 0-1.37-.2-1.95-.5v.03c0 2.08 1.48 3.82 3.44 4.21a4.22 4.22 0 0 1-1.93.07 4.28 4.28 0 0 0 4 2.98 8.521 8.521 0 0 1-5.33 1.84c-.34 0-.68-.02-1.02-.06C3.44 20.29 5.7 21 8.12 21 16 21 20.33 14.46 20.33 8.79c0-.19 0-.37-.01-.56.84-.6 1.56-1.36 2.14-2.23z" />
                                    </svg>
                                </a>
                                <a href="#" className="text-white/60 hover:text-white transition-colors">
                                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.174-.105-.949-.199-2.403.041-3.439.219-.937 1.219-5.175 1.219-5.175s-.31-.62-.31-1.538c0-1.441.833-2.515 1.871-2.515.883 0 1.309.662 1.309 1.456 0 .887-.565 2.212-.857 3.434-.244 1.031.517 1.871 1.532 1.871 1.84 0 3.055-2.366 3.055-5.202 0-2.144-1.447-3.739-4.133-3.739-3.055 0-4.916 2.251-4.916 4.841 0 .883.307 1.508.788 1.998.219.257.219.48.153.74-.041.179-.153.612-.196.783-.061.257-.307.349-.565.257-1.532-.612-2.318-2.122-2.318-3.854 0-2.815 2.402-6.193 7.164-6.193 3.739 0 6.226 2.439 6.226 5.681 0 3.9-2.177 6.848-5.344 6.848-1.072 0-2.082-.609-2.426-1.309l-.652 2.73c-.219.915-.767 1.804-1.199 2.426C9.744 23.741 10.845 24 12.017 24c6.624 0 11.99-5.367 11.99-11.988C24.007 5.367 18.641.001 12.017.001z" />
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
            <AuthDialog
                open={showAuthDialog}
                onOpenChange={setShowAuthDialog}
            />
        </div>
    );
}