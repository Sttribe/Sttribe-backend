import React from 'react';
import { Button } from './ui/button';
import { useToast } from '../hooks/use-toast';

interface SocialSharingProps {
  tribeId?: string;
  tribeName: string;
  achievementType: 'savings' | 'milestone' | 'subscription';
  data: {
    amount: number;
    totalSpend: number;
    tribes: number;
    subscriptions: number;
  };
}

export function SocialSharing({ tribeName, achievementType, data }: SocialSharingProps) {
  const { toast } = useToast();
  
  const shareUrl = 'https://sttribe.com';
  
  const generateMessage = () => {
    const savings = data.amount;
    const tribes = data.tribes;
    const subscriptions = data.subscriptions;
    
    return `🎉 I'm saving ₹${savings}/month by sharing ${subscriptions} streaming subscriptions with ${tribes} tribes on Sttribe! 
    
Join me and start saving on your favorite OTT platforms like Netflix, Disney+ Hotstar, Prime Video & more. 

Split costs, share joy! 💰✨

#Sttribe #StreamingSavings #OTTSharing #MoneySmarter`;
  };

  const shareOnWhatsApp = () => {
    const message = encodeURIComponent(generateMessage() + `\n\nJoin here: ${shareUrl}`);
    const whatsappUrl = `https://wa.me/?text=${message}`;
    window.open(whatsappUrl, '_blank');
  };

  const shareOnTwitter = () => {
    const message = encodeURIComponent(generateMessage());
    const twitterUrl = `https://twitter.com/intent/tweet?text=${message}&url=${encodeURIComponent(shareUrl)}`;
    window.open(twitterUrl, '_blank');
  };

  const shareOnFacebook = () => {
    const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
    window.open(facebookUrl, '_blank');
  };

  const shareOnInstagram = () => {
    // Instagram doesn't support direct text sharing via URL, so we copy text and guide user
    navigator.clipboard.writeText(generateMessage() + `\n\n${shareUrl}`).then(() => {
      toast({
        title: "Text copied!",
        description: "Message copied to clipboard. Open Instagram and paste in your story or post.",
      });
      
      // Try to open Instagram app on mobile
      const instagramUrl = "instagram://app";
      const fallbackUrl = "https://www.instagram.com/";
      
      try {
        window.location.href = instagramUrl;
        setTimeout(() => {
          window.open(fallbackUrl, '_blank');
        }, 500);
      } catch {
        window.open(fallbackUrl, '_blank');
      }
    });
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generateMessage() + `\n\n${shareUrl}`).then(() => {
      toast({
        title: "Success!",
        description: "Achievement message copied to clipboard.",
      });
    });
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-4 rounded-lg border border-blue-200">
        <h3 className="font-semibold text-gray-800 mb-2">Your Achievement</h3>
        <p className="text-sm text-gray-700 leading-relaxed">
          "I'm saving ₹{data.amount}/month by sharing {data.subscriptions} streaming subscriptions with {data.tribes} tribes on Sttribe!"
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Button
          onClick={shareOnWhatsApp}
          className="bg-green-500 hover:bg-green-600 text-white flex items-center justify-center gap-2"
          size="sm"
        >
          <i className="fab fa-whatsapp text-lg"></i>
          WhatsApp
        </Button>

        <Button
          onClick={shareOnTwitter}
          className="bg-blue-500 hover:bg-blue-600 text-white flex items-center justify-center gap-2"
          size="sm"
        >
          <i className="fab fa-twitter text-lg"></i>
          Twitter
        </Button>

        <Button
          onClick={shareOnFacebook}
          className="bg-blue-700 hover:bg-blue-800 text-white flex items-center justify-center gap-2"
          size="sm"
        >
          <i className="fab fa-facebook text-lg"></i>
          Facebook
        </Button>

        <Button
          onClick={shareOnInstagram}
          className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white flex items-center justify-center gap-2"
          size="sm"
        >
          <i className="fab fa-instagram text-lg"></i>
          Instagram
        </Button>
      </div>

      <Button
        onClick={copyToClipboard}
        variant="outline"
        className="w-full border-gray-300 text-gray-700 hover:bg-gray-50"
        size="sm"
      >
        <i className="fas fa-copy mr-2"></i>
        Copy Message
      </Button>
    </div>
  );
}