import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { HelpCircle, DollarSign, Users, Shield, Zap, TrendingDown, Clock } from 'lucide-react';
import { cn } from '../lib/utils';

interface EnhancedFeeTooltipProps {
  baseAmount: number;
  platformFeeRate?: number;
  memberCount?: number;
  savingsPercentage?: number;
  className?: string;
  trigger?: 'hover' | 'click';
  showComparison?: boolean;
}

export function EnhancedFeeTooltip({ 
  baseAmount, 
  platformFeeRate = 0.09, 
  memberCount = 4,
  savingsPercentage = 75,
  className,
  trigger = 'hover',
  showComparison = true
}: EnhancedFeeTooltipProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [animationStep, setAnimationStep] = useState(0);

  const platformFee = baseAmount * platformFeeRate;
  const totalWithFee = baseAmount + platformFee;
  const userShare = totalWithFee / memberCount;
  const individualCost = baseAmount; // Full subscription cost if purchased alone
  const savings = individualCost - userShare;

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (open) {
      setAnimationStep(0);
      const timer = setInterval(() => {
        setAnimationStep(prev => {
          if (prev >= 4) {
            clearInterval(timer);
            return 4;
          }
          return prev + 1;
        });
      }, 600);
    } else {
      setAnimationStep(0);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0, scale: 0.8, y: 10 },
    visible: { 
      opacity: 1, 
      scale: 1,
      y: 0,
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
      transition: { duration: 0.8, ease: "easeInOut" }
    }
  };

  const savingsVariants = {
    hidden: { scale: 0, rotate: -180 },
    visible: { 
      scale: 1, 
      rotate: 0,
      transition: { duration: 0.5, type: "spring", bounce: 0.4 }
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
            <span className="text-sm font-medium">Fee Details</span>
          </button>
        </TooltipTrigger>
        <TooltipContent side="top" className="w-96 p-0 border-0 bg-transparent">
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
                  <h3 className="font-semibold text-gray-900">Smart Cost Breakdown</h3>
                </motion.div>

                {/* Comparison Section */}
                {showComparison && (
                  <motion.div
                    variants={itemVariants}
                    className="grid grid-cols-2 gap-3 mb-4"
                  >
                    <div className={cn(
                      "p-3 rounded-lg border-2 transition-all duration-500",
                      animationStep >= 1 ? "border-red-200 bg-red-50" : "border-gray-200 bg-gray-50"
                    )}>
                      <div className="text-xs text-gray-600 mb-1">Without STTribe</div>
                      <div className="text-lg font-bold text-red-600">₹{individualCost.toFixed(0)}</div>
                      <div className="text-xs text-gray-500">Full subscription cost</div>
                    </div>
                    <div className={cn(
                      "p-3 rounded-lg border-2 transition-all duration-500",
                      animationStep >= 4 ? "border-green-200 bg-green-50" : "border-gray-200 bg-gray-50"
                    )}>
                      <div className="text-xs text-gray-600 mb-1">With STTribe</div>
                      <div className="text-lg font-bold text-green-600">₹{userShare.toFixed(0)}</div>
                      <div className="text-xs text-gray-500">Your share only</div>
                    </div>
                  </motion.div>
                )}

                {/* Detailed Breakdown */}
                <div className="space-y-3">
                  {/* Base Amount */}
                  <motion.div
                    variants={itemVariants}
                    className={cn(
                      "flex justify-between items-center p-3 rounded-lg transition-all duration-500",
                      animationStep >= 2 ? "bg-blue-50 border-2 border-blue-200" : "bg-gray-50"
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
                      animationStep >= 3 ? "bg-orange-50 border-2 border-orange-200" : "bg-gray-50"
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
                      <span>Total Split Among {memberCount} Members</span>
                      <span>₹{totalWithFee.toFixed(2)}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                      <motion.div
                        variants={progressVariants}
                        initial="hidden"
                        animate={animationStep >= 3 ? "visible" : "hidden"}
                        className="h-full bg-gradient-to-r from-blue-500 via-orange-500 to-green-500 origin-left"
                      />
                    </div>
                  </motion.div>

                  {/* Your Share */}
                  <motion.div
                    variants={itemVariants}
                    className={cn(
                      "flex justify-between items-center p-4 rounded-lg transition-all duration-500",
                      animationStep >= 4 ? "bg-green-50 border-2 border-green-200" : "bg-gray-50"
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-green-600" />
                      <span className="text-sm font-medium text-gray-700">Your Share</span>
                    </div>
                    <span className="text-lg font-bold text-green-600">₹{userShare.toFixed(2)}</span>
                  </motion.div>
                </div>

                {/* Savings Highlight */}
                {showComparison && (
                  <motion.div
                    variants={savingsVariants}
                    initial="hidden"
                    animate={animationStep >= 4 ? "visible" : "hidden"}
                    className="bg-gradient-to-r from-green-500 to-emerald-600 text-white p-4 rounded-lg text-center"
                  >
                    <div className="flex items-center justify-center gap-2 mb-1">
                      <TrendingDown className="h-5 w-5" />
                      <span className="font-semibold">You Save</span>
                    </div>
                    <div className="text-2xl font-bold">₹{savings.toFixed(0)}</div>
                    <div className="text-sm opacity-90">{savingsPercentage}% less than individual subscription</div>
                  </motion.div>
                )}

                {/* Benefits */}
                <motion.div
                  variants={itemVariants}
                  className="pt-4 border-t border-gray-100"
                >
                  <div className="text-xs text-gray-600 space-y-2">
                    <div className="flex items-center gap-2">
                      <Shield className="h-3 w-3 text-blue-500" />
                      <span>Secure payment processing & fraud protection</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Zap className="h-3 w-3 text-blue-500" />
                      <span>Instant notifications & automatic renewals</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="h-3 w-3 text-blue-500" />
                      <span>Smart member management & cost optimization</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-3 w-3 text-blue-500" />
                      <span>24/7 support & subscription monitoring</span>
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