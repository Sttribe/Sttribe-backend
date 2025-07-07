import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { HelpCircle, DollarSign, Users, Shield, Zap } from 'lucide-react';
import { cn } from '../lib/utils';

interface FeeBreakdownTooltipProps {
  baseAmount: number;
  platformFeeRate?: number;
  memberCount?: number;
  className?: string;
  trigger?: 'hover' | 'click';
}

export function AnimatedFeeBreakdownTooltip({ 
  baseAmount, 
  platformFeeRate = 0.09, 
  memberCount = 4,
  className,
  trigger = 'hover'
}: FeeBreakdownTooltipProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [animationStep, setAnimationStep] = useState(0);

  const platformFee = baseAmount * platformFeeRate;
  const totalWithFee = baseAmount + platformFee;
  const userShare = totalWithFee / memberCount;

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (open) {
      // Start animation sequence
      setAnimationStep(0);
      const timer = setInterval(() => {
        setAnimationStep(prev => {
          if (prev >= 3) {
            clearInterval(timer);
            return 3;
          }
          return prev + 1;
        });
      }, 800);
    } else {
      setAnimationStep(0);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: { 
      opacity: 1, 
      scale: 1,
      transition: { 
        duration: 0.3,
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: { 
      opacity: 1, 
      x: 0,
      transition: { duration: 0.4 }
    }
  };

  const progressVariants = {
    hidden: { scaleX: 0 },
    visible: { 
      scaleX: 1,
      transition: { duration: 0.6, ease: "easeInOut" }
    }
  };

  return (
    <TooltipProvider>
      <Tooltip open={isOpen} onOpenChange={handleOpenChange}>
        <TooltipTrigger asChild>
          <button 
            className={cn(
              "inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 transition-colors",
              className
            )}
            onClick={trigger === 'click' ? () => handleOpenChange(!isOpen) : undefined}
          >
            <HelpCircle size={16} />
            <span className="text-sm font-medium">Fee Breakdown</span>
          </button>
        </TooltipTrigger>
        <TooltipContent side="top" className="w-80 p-0 border-0 bg-transparent">
          <AnimatePresence>
            {isOpen && (
              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                exit="hidden"
                className="bg-white rounded-xl shadow-2xl border border-gray-200 p-6 space-y-4"
              >
                <motion.div 
                  variants={itemVariants}
                  className="flex items-center gap-2 pb-3 border-b border-gray-100"
                >
                  <DollarSign className="h-5 w-5 text-green-600" />
                  <h3 className="font-semibold text-gray-900">Payment Breakdown</h3>
                </motion.div>

                {/* Base Amount */}
                <motion.div
                  variants={itemVariants}
                  className={cn(
                    "flex justify-between items-center p-3 rounded-lg transition-all duration-500",
                    animationStep >= 1 ? "bg-blue-50 border-2 border-blue-200" : "bg-gray-50"
                  )}
                >
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                    <span className="text-sm text-gray-700">Subscription Cost</span>
                  </div>
                  <span className="font-semibold text-gray-900">₹{baseAmount.toFixed(2)}</span>
                </motion.div>

                {/* Platform Fee */}
                <motion.div
                  variants={itemVariants}
                  className={cn(
                    "flex justify-between items-center p-3 rounded-lg transition-all duration-500",
                    animationStep >= 2 ? "bg-orange-50 border-2 border-orange-200" : "bg-gray-50"
                  )}
                >
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                    <span className="text-sm text-gray-700">STTribe Fee ({(platformFeeRate * 100).toFixed(0)}%)</span>
                  </div>
                  <span className="font-semibold text-gray-900">₹{platformFee.toFixed(2)}</span>
                </motion.div>

                {/* Progress Bar */}
                <motion.div className="space-y-2">
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>Total Amount</span>
                    <span>₹{totalWithFee.toFixed(2)}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                    <motion.div
                      variants={progressVariants}
                      initial="hidden"
                      animate={animationStep >= 2 ? "visible" : "hidden"}
                      className="h-full bg-gradient-to-r from-blue-500 to-orange-500 origin-left"
                    />
                  </div>
                </motion.div>

                {/* Your Share */}
                <motion.div
                  variants={itemVariants}
                  className={cn(
                    "flex justify-between items-center p-4 rounded-lg transition-all duration-500",
                    animationStep >= 3 ? "bg-green-50 border-2 border-green-200" : "bg-gray-50"
                  )}
                >
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-green-600" />
                    <span className="text-sm font-medium text-gray-700">Your Share ({memberCount} members)</span>
                  </div>
                  <span className="text-lg font-bold text-green-600">₹{userShare.toFixed(2)}</span>
                </motion.div>

                {/* Benefits */}
                <motion.div
                  variants={itemVariants}
                  className="mt-4 pt-4 border-t border-gray-100"
                >
                  <div className="text-xs text-gray-600 space-y-2">
                    <div className="flex items-center gap-2">
                      <Shield className="h-3 w-3 text-blue-500" />
                      <span>Secure payment processing</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Zap className="h-3 w-3 text-blue-500" />
                      <span>Instant tribe notifications</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="h-3 w-3 text-blue-500" />
                      <span>Member management tools</span>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}