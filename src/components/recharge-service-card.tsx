import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Smartphone, Tv, Zap, Droplets, Wifi, Shield, CreditCard, GraduationCap, Home, TrendingUp, Music, Heart, Newspaper } from 'lucide-react';

interface ServiceCardProps {
  service: {
    id: string;
    name: string;
    provider: string;
    category: string;
  };
  onSelect: (service: any) => void;
}

export function RechargeServiceCard({ service, onSelect }: ServiceCardProps) {
  const getCategoryIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case 'entertainment': return <Tv className="w-5 h-5" />;
      case 'music': return <Music className="w-5 h-5" />;
      case 'health & fitness': return <Heart className="w-5 h-5" />;
      case 'healthcare': return <Shield className="w-5 h-5" />;
      case 'education': return <GraduationCap className="w-5 h-5" />;
      case 'news': return <Newspaper className="w-5 h-5" />;
      case 'financial': return <CreditCard className="w-5 h-5" />;
      case 'telecom': return <Smartphone className="w-5 h-5" />;
      case 'internet': return <Wifi className="w-5 h-5" />;
      case 'utility bills': return <Zap className="w-5 h-5" />;
      default: return <CreditCard className="w-5 h-5" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category.toLowerCase()) {
      case 'entertainment': return 'bg-purple-100 text-purple-800';
      case 'music': return 'bg-pink-100 text-pink-800';
      case 'health & fitness': return 'bg-green-100 text-green-800';
      case 'healthcare': return 'bg-blue-100 text-blue-800';
      case 'education': return 'bg-yellow-100 text-yellow-800';
      case 'news': return 'bg-gray-100 text-gray-800';
      case 'financial': return 'bg-indigo-100 text-indigo-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card className="hover:shadow-lg transition-all duration-200 cursor-pointer group" onClick={() => onSelect(service)}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center space-x-2">
            {getCategoryIcon(service.category)}
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-black text-sm truncate group-hover:text-blue-600 transition-colors">
                {service.provider}
              </h3>
              <p className="text-xs text-gray-600 truncate">{service.name}</p>
            </div>
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <Badge 
            variant="secondary" 
            className={`text-xs px-2 py-1 ${getCategoryColor(service.category)}`}
          >
            {service.category}
          </Badge>
          
          <Button 
            size="sm" 
            variant="ghost" 
            className="text-xs opacity-0 group-hover:opacity-100 transition-opacity"
          >
            Select
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}