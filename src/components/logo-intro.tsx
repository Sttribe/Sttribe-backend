import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import logoImage from '../attached_assets/2543_090525_Sttribe_HP-PNG-01.png';

interface LogoIntroProps {
  onComplete: () => void;
}

export const LogoIntro: React.FC<LogoIntroProps> = ({ onComplete }) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentStep, setCurrentStep] = useState(0);
  const audioContextRef = useRef<AudioContext | null>(null);

  // Create audio context and play sounds
  const playSound = (frequency: number, duration: number, volume: number = 0.1) => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      
      const audioContext = audioContextRef.current;
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
      oscillator.type = 'sine';
      
      gainNode.gain.setValueAtTime(0, audioContext.currentTime);
      gainNode.gain.linearRampToValueAtTime(volume, audioContext.currentTime + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + duration);
    } catch (error) {
      // Silently fail if audio context not supported
    }
  };

  useEffect(() => {
    const steps = [
      { delay: 0, duration: 1000 },    // Step 0: Initial fade in
      { delay: 1000, duration: 1500 }, // Step 1: Show logo
      { delay: 2500, duration: 800 },  // Step 2: Transform with effects
      { delay: 3300, duration: 500 },  // Step 3: Fade out
    ];

    const timers = steps.map((step, index) => 
      setTimeout(() => {
        setCurrentStep(index + 1);
        
        // Play sound effects at specific steps
        if (index === 1) {
          playSound(440, 0.3, 0.05); // A note
        } else if (index === 2) {
          playSound(554, 0.3, 0.05); // C# note
          setTimeout(() => playSound(659, 0.2, 0.05), 100); // E note
        }
      }, step.delay)
    );

    // Auto complete after animation
    const completeTimer = setTimeout(() => {
      setIsPlaying(false);
      onComplete();
    }, 4000);

    return () => {
      timers.forEach(clearTimeout);
      clearTimeout(completeTimer);
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, [onComplete]);

  const handleSkip = () => {
    setIsPlaying(false);
    setTimeout(onComplete, 200);
  };

  return (
    <AnimatePresence>
      {isPlaying && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
          style={{
            background: "linear-gradient(135deg, #0c0c0c 0%, #1a1a2e 25%, #16213e 50%, #0f0f23 75%, #000000 100%)"
          }}
        >
          {/* Animated Background Particles */}
          <div className="absolute inset-0 pointer-events-none">
            {[...Array(40)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute rounded-full"
                style={{
                  width: Math.random() * 4 + 1,
                  height: Math.random() * 4 + 1,
                  background: `rgba(59, 130, 246, ${Math.random() * 0.5 + 0.2})`,
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                }}
                animate={{
                  y: [0, -40, 0],
                  x: [0, Math.random() * 20 - 10, 0],
                  opacity: [0.2, 0.8, 0.2],
                  scale: [0.5, 1.2, 0.5]
                }}
                transition={{
                  duration: 4 + Math.random() * 3,
                  repeat: Infinity,
                  delay: Math.random() * 3,
                  ease: "easeInOut"
                }}
              />
            ))}
          </div>

          {/* Glowing Orbs */}
          <motion.div
            className="absolute top-1/4 left-1/5 w-40 h-40 rounded-full pointer-events-none"
            style={{
              background: "radial-gradient(circle, rgba(59, 130, 246, 0.4) 0%, rgba(59, 130, 246, 0.1) 50%, transparent 70%)",
              filter: "blur(30px)"
            }}
            animate={{
              scale: [1, 1.3, 1],
              opacity: [0.3, 0.7, 0.3],
              x: [0, 20, 0],
              y: [0, -15, 0]
            }}
            transition={{
              duration: 6,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
          
          <motion.div
            className="absolute bottom-1/4 right-1/5 w-32 h-32 rounded-full pointer-events-none"
            style={{
              background: "radial-gradient(circle, rgba(139, 92, 246, 0.4) 0%, rgba(139, 92, 246, 0.1) 50%, transparent 70%)",
              filter: "blur(25px)"
            }}
            animate={{
              scale: [1, 1.4, 1],
              opacity: [0.2, 0.6, 0.2],
              x: [0, -25, 0],
              y: [0, 20, 0]
            }}
            transition={{
              duration: 5,
              repeat: Infinity,
              delay: 1.5,
              ease: "easeInOut"
            }}
          />

          {/* Central Glow Effect */}
          <motion.div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: "radial-gradient(ellipse at center, rgba(59, 130, 246, 0.1) 0%, transparent 60%)",
            }}
            animate={{
              opacity: [0.3, 0.6, 0.3],
              scale: [1, 1.1, 1]
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />

          {/* Skip Button */}
          <motion.button
            onClick={handleSkip}
            className="absolute top-8 right-8 text-white/80 hover:text-white text-sm font-medium px-6 py-3 rounded-full backdrop-blur-sm border border-white/20 hover:border-white/40 hover:bg-white/10 transition-all duration-300 z-10"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: 0.5 }}
            whileHover={{ scale: 1.05, boxShadow: "0 0 20px rgba(59, 130, 246, 0.3)" }}
            whileTap={{ scale: 0.95 }}
          >
            Skip Intro
          </motion.button>

          {/* Logo Animation Container */}
          <div className="flex flex-col items-center justify-center">
            {/* Logo Image Animation */}
            <motion.div
              initial={{ scale: 0.5, opacity: 0, rotateY: 180 }}
              animate={{ 
                scale: currentStep >= 1 ? 1 : 0.5,
                opacity: currentStep >= 1 ? 1 : 0,
                rotateY: currentStep >= 1 ? 0 : 180
              }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              className="relative mb-8"
            >
              {/* Glow Effect Behind Logo */}
              <motion.div
                className="absolute inset-0 blur-3xl opacity-60"
                initial={{ opacity: 0 }}
                animate={{ opacity: currentStep >= 2 ? 0.6 : 0 }}
                transition={{ duration: 0.8, delay: 0.5 }}
                style={{
                  background: "radial-gradient(ellipse, rgba(59, 130, 246, 0.8), rgba(139, 92, 246, 0.6), rgba(239, 68, 68, 0.4))",
                  transform: "scale(1.5)"
                }}
              />
              
              <motion.img
                src="https://via.placeholder.com/300x100" // Placeholder for logo image
                alt="Sttribe Logo"
                className="w-80 md:w-96 h-auto relative z-10"
                initial={{ filter: "brightness(0.7)" }}
                animate={{
                  filter: currentStep >= 2 ? [
                    "brightness(1) drop-shadow(0 0 20px rgba(59, 130, 246, 0.8))",
                    "brightness(1.1) drop-shadow(0 0 30px rgba(139, 92, 246, 0.8))",
                    "brightness(1) drop-shadow(0 0 20px rgba(59, 130, 246, 0.8))"
                  ] : "brightness(0.7)",
                  scale: currentStep >= 2 ? [1, 1.02, 1] : 1
                }}
                transition={{
                  filter: { duration: 2, repeat: Infinity },
                  scale: { duration: 3, repeat: Infinity }
                }}
              />
            </motion.div>

            {/* Tagline */}
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ 
                opacity: currentStep >= 2 ? 1 : 0,
                y: currentStep >= 2 ? 0 : 20,
                scale: currentStep >= 2 ? 1 : 0.9
              }}
              transition={{ delay: 1.2, duration: 0.8, ease: "easeOut" }}
              className="text-center mt-6 relative"
            >
              <motion.div
                className="text-lg md:text-xl font-light tracking-wider text-white/90 relative z-10"
                animate={currentStep >= 2 ? {
                  textShadow: [
                    "0 0 10px rgba(59, 130, 246, 0.5)",
                    "0 0 20px rgba(139, 92, 246, 0.5)",
                    "0 0 10px rgba(59, 130, 246, 0.5)"
                  ]
                } : {}}
                transition={{ duration: 2, repeat: Infinity }}
              >
                Share • Save • Stream Together
              </motion.div>
              
              {/* Tagline Underline Effect */}
              <motion.div
                className="absolute bottom-0 left-1/2 transform -translate-x-1/2 h-0.5 bg-gradient-to-r from-blue-500 via-purple-500 to-red-500"
                initial={{ width: 0 }}
                animate={{ width: currentStep >= 2 ? "80%" : 0 }}
                transition={{ delay: 1.8, duration: 0.8, ease: "easeOut" }}
              />
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};