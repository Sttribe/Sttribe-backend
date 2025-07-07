// Popular mobile recharge plans and data for major operators
export const MOBILE_RECHARGE_PLANS = {
  JIO: [
    { amount: 149, validity: '24 days', data: '1GB/day', description: 'Unlimited Voice + SMS' },
    { amount: 199, validity: '23 days', data: '1.5GB/day', description: 'Unlimited Voice + SMS + JioApps' },
    { amount: 299, validity: '28 days', data: '2GB/day', description: 'Unlimited Voice + SMS + JioApps' },
    { amount: 399, validity: '28 days', data: '2.5GB/day', description: 'Unlimited Voice + SMS + JioApps' },
    { amount: 555, validity: '56 days', data: '1.5GB/day', description: 'Unlimited Voice + SMS + JioApps' },
    { amount: 666, validity: '84 days', data: '1.5GB/day', description: 'Unlimited Voice + SMS + JioApps' },
    { amount: 719, validity: '84 days', data: '1.5GB/day', description: 'Unlimited Voice + SMS + Disney+Hotstar' },
    { amount: 999, validity: '84 days', data: '2GB/day', description: 'Unlimited Voice + SMS + JioApps' },
    { amount: 1559, validity: '336 days', data: '24GB', description: 'Unlimited Voice + SMS + JioApps' },
    { amount: 2999, validity: '365 days', data: '2.5GB/day', description: 'Unlimited Voice + SMS + JioApps' }
  ],
  
  AIRTEL: [
    { amount: 155, validity: '24 days', data: '1GB/day', description: 'Unlimited Voice + SMS + Airtel Thanks' },
    { amount: 209, validity: '28 days', data: '1GB/day', description: 'Unlimited Voice + SMS + Airtel Thanks' },
    { amount: 299, validity: '28 days', data: '1.5GB/day', description: 'Unlimited Voice + SMS + Airtel Thanks' },
    { amount: 359, validity: '28 days', data: '2GB/day', description: 'Unlimited Voice + SMS + Airtel Thanks' },
    { amount: 549, validity: '56 days', data: '2GB/day', description: 'Unlimited Voice + SMS + Airtel Thanks' },
    { amount: 699, validity: '56 days', data: '1.5GB/day', description: 'Unlimited Voice + SMS + Disney+Hotstar' },
    { amount: 999, validity: '84 days', data: '2GB/day', description: 'Unlimited Voice + SMS + Airtel Thanks' },
    { amount: 1799, validity: '365 days', data: '24GB', description: 'Unlimited Voice + SMS + Airtel Thanks' },
    { amount: 2999, validity: '365 days', data: '2GB/day', description: 'Unlimited Voice + SMS + Disney+Hotstar' }
  ],
  
  VI: [
    { amount: 149, validity: '18 days', data: '1GB/day', description: 'Unlimited Voice + SMS + Vi Movies & TV' },
    { amount: 199, validity: '24 days', data: '1GB/day', description: 'Unlimited Voice + SMS + Vi Movies & TV' },
    { amount: 269, validity: '28 days', data: '1GB/day', description: 'Unlimited Voice + SMS + Vi Movies & TV' },
    { amount: 299, validity: '28 days', data: '1.5GB/day', description: 'Unlimited Voice + SMS + Vi Movies & TV' },
    { amount: 379, validity: '28 days', data: '2.5GB/day', description: 'Unlimited Voice + SMS + Vi Movies & TV' },
    { amount: 539, validity: '56 days', data: '1GB/day', description: 'Unlimited Voice + SMS + Vi Movies & TV' },
    { amount: 719, validity: '56 days', data: '1.5GB/day', description: 'Unlimited Voice + SMS + SonyLIV' },
    { amount: 999, validity: '70 days', data: '1.5GB/day', description: 'Unlimited Voice + SMS + Vi Movies & TV' },
    { amount: 1799, validity: '365 days', data: '24GB', description: 'Unlimited Voice + SMS + Vi Movies & TV' }
  ],
  
  BSNL: [
    { amount: 107, validity: '25 days', data: '2GB/day', description: 'Unlimited Voice + SMS' },
    { amount: 118, validity: '26 days', data: '1GB/day', description: 'Unlimited Voice + SMS' },
    { amount: 187, validity: '28 days', data: '2GB/day', description: 'Unlimited Voice + SMS' },
    { amount: 197, validity: '30 days', data: '2GB/day', description: 'Unlimited Voice + SMS' },
    { amount: 298, validity: '54 days', data: '1GB/day', description: 'Unlimited Voice + SMS' },
    { amount: 397, validity: '80 days', data: '1GB/day', description: 'Unlimited Voice + SMS' },
    { amount: 997, validity: '160 days', data: '3GB/day', description: 'Unlimited Voice + SMS' },
    { amount: 1999, validity: '365 days', data: '600GB', description: 'Unlimited Voice + SMS' }
  ]
};

// DTH recharge packs for popular operators
export const DTH_RECHARGE_PACKS = {
  TATASKY: [
    { amount: 153, validity: '30 days', channels: 'Free to Air channels', description: 'Basic pack' },
    { amount: 200, validity: '30 days', channels: '100+ channels', description: 'Sports Special' },
    { amount: 240, validity: '30 days', channels: '150+ channels', description: 'Family pack' },
    { amount: 340, validity: '30 days', channels: '200+ channels', description: 'Premium pack' },
    { amount: 424, validity: '30 days', channels: '250+ channels', description: 'Super pack' },
    { amount: 501, validity: '30 days', channels: '300+ channels', description: 'Raja pack' },
    { amount: 700, validity: '30 days', channels: '350+ channels', description: 'Maharaja pack' }
  ],
  
  AIRTEL_DTH: [
    { amount: 154, validity: '30 days', channels: 'Free to Air channels', description: 'Basic pack' },
    { amount: 199, validity: '30 days', channels: '120+ channels', description: 'Family Entertainment pack' },
    { amount: 299, validity: '30 days', channels: '180+ channels', description: 'Premium pack' },
    { amount: 399, validity: '30 days', channels: '220+ channels', description: 'Super pack' },
    { amount: 499, validity: '30 days', channels: '280+ channels', description: 'VIP pack' },
    { amount: 699, validity: '30 days', channels: '350+ channels', description: 'Platinum pack' }
  ],
  
  DISH_TV: [
    { amount: 153, validity: '30 days', channels: 'Free to Air channels', description: 'Basic pack' },
    { amount: 190, validity: '30 days', channels: '110+ channels', description: 'Family pack' },
    { amount: 290, validity: '30 days', channels: '170+ channels', description: 'Premium pack' },
    { amount: 390, validity: '30 days', channels: '210+ channels', description: 'Super pack' },
    { amount: 590, validity: '30 days', channels: '300+ channels', description: 'Mega pack' }
  ]
};

// Popular broadband plans
export const BROADBAND_PLANS = {
  JIO_FIBER: [
    { amount: 399, speed: '30 Mbps', data: 'Unlimited', description: 'Basic plan' },
    { amount: 699, speed: '100 Mbps', data: 'Unlimited', description: 'Entertainment plan + OTT apps' },
    { amount: 999, speed: '150 Mbps', data: 'Unlimited', description: 'Premium plan + multiple OTT apps' },
    { amount: 1499, speed: '300 Mbps', data: 'Unlimited', description: 'Platinum plan + all OTT apps' },
    { amount: 2499, speed: '500 Mbps', data: 'Unlimited', description: 'Titanium plan + all OTT apps' },
    { amount: 3999, speed: '1 Gbps', data: 'Unlimited', description: 'Diamond plan + all OTT apps' }
  ],
  
  AIRTEL_BROADBAND: [
    { amount: 499, speed: '40 Mbps', data: 'Unlimited', description: 'Basic plan' },
    { amount: 799, speed: '100 Mbps', data: 'Unlimited', description: 'Entertainment plan + Airtel Xstream' },
    { amount: 999, speed: '200 Mbps', data: 'Unlimited', description: 'Premium plan + OTT apps' },
    { amount: 1599, speed: '300 Mbps', data: 'Unlimited', description: 'VIP plan + multiple OTT apps' },
    { amount: 3999, speed: '1 Gbps', data: 'Unlimited', description: 'Platinum plan + all OTT apps' }
  ],
  
  ACT_FIBERNET: [
    { amount: 549, speed: '75 Mbps', data: 'Unlimited', description: 'ACT Storm' },
    { amount: 799, speed: '150 Mbps', data: 'Unlimited', description: 'ACT Lightning' },
    { amount: 1049, speed: '200 Mbps', data: 'Unlimited', description: 'ACT Incredible' },
    { amount: 1999, speed: '300 Mbps', data: 'Unlimited', description: 'ACT Giga' }
  ]
};