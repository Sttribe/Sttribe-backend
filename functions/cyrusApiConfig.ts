// Cyrus API Configuration for Recharge and Bill Payment Services
export const CYRUS_API_CONFIG = {
  baseUrl: 'https://api.cyrusteam.com/v1', // Based on Postman documentation
  endpoints: {
    // Mobile/DTH Recharges
    mobileRecharge: '/recharge/mobile',
    dthRecharge: '/recharge/dth',
    
    // Bill Payments
    electricity: '/billpay/electricity',
    gas: '/billpay/gas',
    water: '/billpay/water',
    broadband: '/billpay/broadband',
    landline: '/billpay/landline',
    insurance: '/billpay/insurance',
    
    // OTT Subscriptions
    ottSubscription: '/subscription/ott',
    
    // Utility Services
    municipalServices: '/billpay/municipal',
    education: '/billpay/education',
    housing: '/billpay/housing',
    
    // Service validation
    validateService: '/validate',
    getOperators: '/operators',
    getCircles: '/circles'
  },

  // Real operators and service providers in India
  operators: {
    mobile: [
      { code: 'JIO', name: 'Reliance Jio', type: 'prepaid,postpaid' },
      { code: 'AIRTEL', name: 'Bharti Airtel', type: 'prepaid,postpaid' },
      { code: 'VI', name: 'Vodafone Idea (Vi)', type: 'prepaid,postpaid' },
      { code: 'BSNL', name: 'BSNL', type: 'prepaid,postpaid' },
      { code: 'MTNL', name: 'MTNL', type: 'prepaid,postpaid' }
    ],
    
    dth: [
      { code: 'TATASKY', name: 'Tata Play (Tata Sky)', popular: true },
      { code: 'AIRTEL_DTH', name: 'Airtel Digital TV', popular: true },
      { code: 'DISH_TV', name: 'Dish TV', popular: true },
      { code: 'SUNDIRECT', name: 'Sun Direct' },
      { code: 'VIDEOCON', name: 'Videocon D2H' },
      { code: 'DD_FREE_DISH', name: 'DD Free Dish' }
    ],
    
    electricity: [
      // Karnataka
      { code: 'BESCOM', name: 'BESCOM (Bangalore)', state: 'Karnataka' },
      { code: 'MESCOM', name: 'MESCOM (Mangalore)', state: 'Karnataka' },
      { code: 'HESCOM', name: 'HESCOM (Hubli)', state: 'Karnataka' },
      { code: 'GESCOM', name: 'GESCOM (Gulbarga)', state: 'Karnataka' },
      { code: 'CHESCOM', name: 'CHESCOM (Chamundeshwari)', state: 'Karnataka' },
      
      // Maharashtra
      { code: 'MSEB', name: 'MSEB (Maharashtra)', state: 'Maharashtra' },
      { code: 'TATA_POWER_MUMBAI', name: 'Tata Power Mumbai', state: 'Maharashtra' },
      { code: 'ADANI_ELECTRICITY', name: 'Adani Electricity Mumbai', state: 'Maharashtra' },
      
      // Tamil Nadu
      { code: 'TNEB', name: 'TNEB (Tamil Nadu)', state: 'Tamil Nadu' },
      
      // Kerala
      { code: 'KSEB', name: 'KSEB (Kerala)', state: 'Kerala' },
      
      // Delhi
      { code: 'BSES_RAJDHANI', name: 'BSES Rajdhani (Delhi)', state: 'Delhi' },
      { code: 'BSES_YAMUNA', name: 'BSES Yamuna (Delhi)', state: 'Delhi' },
      { code: 'TATA_POWER_DELHI', name: 'Tata Power Delhi', state: 'Delhi' },
      
      // West Bengal
      { code: 'WBSEDCL', name: 'WBSEDCL (West Bengal)', state: 'West Bengal' },
      
      // Gujarat
      { code: 'UGVCL', name: 'UGVCL (Gujarat)', state: 'Gujarat' },
      { code: 'MGVCL', name: 'MGVCL (Gujarat)', state: 'Gujarat' },
      { code: 'PGVCL', name: 'PGVCL (Gujarat)', state: 'Gujarat' },
      
      // Rajasthan
      { code: 'JVVNL', name: 'JVVNL (Rajasthan)', state: 'Rajasthan' },
      
      // Haryana
      { code: 'DHBVN', name: 'DHBVN (Haryana)', state: 'Haryana' },
      { code: 'UHBVN', name: 'UHBVN (Haryana)', state: 'Haryana' },
      
      // Punjab
      { code: 'PSPCL', name: 'PSPCL (Punjab)', state: 'Punjab' },
      
      // Uttar Pradesh
      { code: 'UPPCL', name: 'UPPCL (Uttar Pradesh)', state: 'Uttar Pradesh' }
    ],
    
    gas: [
      { code: 'INDANE', name: 'Indane Gas', company: 'Indian Oil Corporation' },
      { code: 'HP_GAS', name: 'HP Gas', company: 'Hindustan Petroleum' },
      { code: 'BHARAT_GAS', name: 'Bharat Gas', company: 'Bharat Petroleum' },
      { code: 'ADANI_GAS', name: 'Adani Gas', company: 'Adani Total Gas' },
      { code: 'IGL', name: 'Indraprastha Gas Limited', company: 'IGL' },
      { code: 'GUJARAT_GAS', name: 'Gujarat Gas', company: 'Gujarat Gas Limited' }
    ],
    
    water: [
      { code: 'BWSSB', name: 'BWSSB (Bangalore Water)', state: 'Karnataka' },
      { code: 'DJB', name: 'Delhi Jal Board', state: 'Delhi' },
      { code: 'BMC_WATER', name: 'BMC Water (Mumbai)', state: 'Maharashtra' },
      { code: 'CHENNAI_METRO_WATER', name: 'Chennai Metro Water', state: 'Tamil Nadu' },
      { code: 'HYDERABAD_WATER', name: 'Hyderabad Water Board', state: 'Telangana' },
      { code: 'PUNE_WATER', name: 'Pune Municipal Corporation Water', state: 'Maharashtra' },
      { code: 'AHMEDABAD_WATER', name: 'Ahmedabad Municipal Corporation Water', state: 'Gujarat' }
    ],
    
    broadband: [
      { code: 'ACT_FIBERNET', name: 'ACT Fibernet', popular: true },
      { code: 'AIRTEL_BROADBAND', name: 'Airtel Xstream Fiber', popular: true },
      { code: 'JIO_FIBER', name: 'Jio Fiber', popular: true },
      { code: 'BSNL_BROADBAND', name: 'BSNL Broadband' },
      { code: 'TIKONA', name: 'Tikona' },
      { code: 'HATHWAY', name: 'Hathway Broadband' },
      { code: 'SPECTRANET', name: 'Spectranet' },
      { code: 'EXCITEL', name: 'Excitel' },
      { code: 'DEN_BROADBAND', name: 'DEN Broadband' },
      { code: 'WISHNET', name: 'Wishnet' },
      { code: 'ALLIANCE_BROADBAND', name: 'Alliance Broadband' }
    ],
    
    insurance: [
      { code: 'LIC', name: 'Life Insurance Corporation of India', type: 'Life Insurance' },
      { code: 'SBI_LIFE', name: 'SBI Life Insurance', type: 'Life Insurance' },
      { code: 'HDFC_LIFE', name: 'HDFC Life Insurance', type: 'Life Insurance' },
      { code: 'ICICI_PRUDENTIAL', name: 'ICICI Prudential Life Insurance', type: 'Life Insurance' },
      { code: 'MAX_LIFE', name: 'Max Life Insurance', type: 'Life Insurance' },
      { code: 'BAJAJ_ALLIANZ_LIFE', name: 'Bajaj Allianz Life Insurance', type: 'Life Insurance' },
      { code: 'BAJAJ_ALLIANZ_GENERAL', name: 'Bajaj Allianz General Insurance', type: 'General Insurance' },
      { code: 'HDFC_ERGO', name: 'HDFC ERGO General Insurance', type: 'General Insurance' },
      { code: 'IFFCO_TOKIO', name: 'IFFCO Tokio General Insurance', type: 'General Insurance' },
      { code: 'NEW_INDIA_ASSURANCE', name: 'New India Assurance', type: 'General Insurance' },
      { code: 'ORIENTAL_INSURANCE', name: 'Oriental Insurance', type: 'General Insurance' },
      { code: 'UNITED_INDIA_INSURANCE', name: 'United India Insurance', type: 'General Insurance' }
    ],
    
    landline: [
      { code: 'BSNL_LANDLINE', name: 'BSNL Landline' },
      { code: 'MTNL_LANDLINE', name: 'MTNL Landline' },
      { code: 'AIRTEL_LANDLINE', name: 'Airtel Landline' },
      { code: 'TATA_TELESERVICES', name: 'Tata Teleservices' }
    ]
  },

  // Mobile service circles
  circles: [
    { code: 'ANDHRA_PRADESH', name: 'Andhra Pradesh', region: 'South' },
    { code: 'ASSAM', name: 'Assam', region: 'North East' },
    { code: 'BIHAR', name: 'Bihar', region: 'East' },
    { code: 'DELHI', name: 'Delhi', region: 'North' },
    { code: 'GUJARAT', name: 'Gujarat', region: 'West' },
    { code: 'HARYANA', name: 'Haryana', region: 'North' },
    { code: 'HIMACHAL_PRADESH', name: 'Himachal Pradesh', region: 'North' },
    { code: 'JAMMU_KASHMIR', name: 'Jammu & Kashmir', region: 'North' },
    { code: 'KARNATAKA', name: 'Karnataka', region: 'South' },
    { code: 'KERALA', name: 'Kerala', region: 'South' },
    { code: 'KOLKATA', name: 'Kolkata', region: 'East' },
    { code: 'MADHYA_PRADESH', name: 'Madhya Pradesh', region: 'Central' },
    { code: 'MAHARASHTRA', name: 'Maharashtra', region: 'West' },
    { code: 'MUMBAI', name: 'Mumbai', region: 'West' },
    { code: 'NORTH_EAST', name: 'North East', region: 'North East' },
    { code: 'ORISSA', name: 'Odisha', region: 'East' },
    { code: 'PUNJAB', name: 'Punjab', region: 'North' },
    { code: 'RAJASTHAN', name: 'Rajasthan', region: 'North' },
    { code: 'TAMIL_NADU', name: 'Tamil Nadu', region: 'South' },
    { code: 'TELANGANA', name: 'Telangana', region: 'South' },
    { code: 'UP_EAST', name: 'UP East', region: 'North' },
    { code: 'UP_WEST', name: 'UP West', region: 'North' },
    { code: 'WEST_BENGAL', name: 'West Bengal', region: 'East' }
  ],
  
  // Service Categories with Margins from attached image
  serviceCategories: {
    electricity: { margin: 1.50, category: 'Utility Bills' },
    postpaid: { margin: 2.00, category: 'Mobile Services' },
    landline: { margin: 2.00, category: 'Telecom' },
    broadband: { margin: 2.50, category: 'Internet' },
    gas: { margin: 1.50, category: 'Utility Bills' },
    insurance: { margin: 2.50, category: 'Insurance' },
    water: { margin: 1.50, category: 'Utility Bills' },
    fastag: { margin: 0.18, category: 'Transport', isPercentage: true },
    loanRepayment: { margin: 2.00, category: 'Financial' },
    municipal: { margin: 0.50, category: 'Government' },
    housing: { margin: 3.00, category: 'Housing' },
    cable: { margin: 3.00, category: 'Entertainment' },
    clubs: { margin: 3.00, category: 'Associations' },
    education: { margin: 2.00, category: 'Education' },
    hospital: { margin: 0.50, category: 'Healthcare' },
    donation: { margin: 0.70, category: 'Social' },
    recurring: { margin: 0.50, category: 'Recurring' },
    subscription: { margin: 0.70, category: 'Subscriptions', isPercentage: true }
  }
};

// OTT Services from the provided list with their service codes
export const CYRUS_OTT_SERVICES = [
  { id: 'ZEEL', name: 'ZEE5 Subscription', provider: 'ZEE5', category: 'Entertainment' },
  { id: 'IND11497', name: 'Urmi Yoga Academy Subscription', provider: 'Urmi Yoga Academy', category: 'Health & Fitness' },
  { id: 'IND11085', name: 'The Indian Express Subscription', provider: 'The Indian Express', category: 'News' },
  { id: 'IND11026', name: 'Sree Bharat Labs Subscription', provider: 'Sree Bharat Labs', category: 'Healthcare' },
  { id: 'IND11183', name: 'SonyLIV Subscription', provider: 'SonyLIV', category: 'Entertainment' },
  { id: 'SHEMSB', name: 'Shemaroo -IBADAT Subscription', provider: 'Shemaroo', category: 'Entertainment' },
  { id: 'SHEMESB', name: 'Shemaroo Entertainment -Bhakti Subscription', provider: 'Shemaroo', category: 'Entertainment' },
  { id: 'IND11303', name: 'Primeflix Pvt Ltd Subscription', provider: 'Primeflix', category: 'Entertainment' },
  { id: 'IND11563', name: 'Prasann Yog Subscription', provider: 'Prasann Yog', category: 'Health & Fitness' },
  { id: 'IND11245', name: 'Pocket FM Subscription', provider: 'Pocket FM', category: 'Audio' },
  { id: 'IND12422', name: 'Pine Labs Pvt Ltd Subscription', provider: 'Pine Labs', category: 'Financial' },
  { id: 'P', name: 'Parentlane Subscription', provider: 'Parentlane', category: 'Parenting' },
  { id: 'N-EBSPL', name: 'Nupay - Entellus Business Solutions Pvt Ltd Subscription', provider: 'Nupay', category: 'Financial' },
  { id: 'IND29416', name: 'Novi Digital Entertainment Pvt Ltd Subscription', provider: 'Novi Digital', category: 'Entertainment' },
  { id: 'IND11074', name: 'MyUpchar Subscription', provider: 'MyUpchar', category: 'Healthcare' },
  { id: 'IND29464', name: 'Mobile Screen Protect One Assist Subscription', provider: 'One Assist', category: 'Insurance' },
  { id: 'IND12272', name: 'Mobile Screen Protect Across Assist Subscription', provider: 'Across Assist', category: 'Insurance' },
  { id: 'IND11033', name: 'MediBuddy Subscription', provider: 'MediBuddy', category: 'Healthcare' },
  { id: 'IND11083', name: 'Manashakti Rest New Way Subscription', provider: 'Manashakti', category: 'Health & Fitness' },
  { id: 'IND29448', name: 'Lions Gate Play Subscription', provider: 'Lions Gate Play', category: 'Entertainment' },
  { id: 'IND11022', name: 'Jyoshith Jewellers Subscription', provider: 'Jyoshith Jewellers', category: 'Retail' },
  { id: 'IND10948', name: 'Hungama Play Subscription', provider: 'Hungama Play', category: 'Entertainment' },
  { id: 'IND10949', name: 'Hungama Music Subscription', provider: 'Hungama Music', category: 'Music' },
  { id: 'HTD', name: 'HT Digital Subscription', provider: 'HT Digital', category: 'News' },
  { id: 'IND10911', name: 'Hindustan Times Newspaper Subscription', provider: 'Hindustan Times', category: 'News' },
  { id: 'IND12408', name: 'Gyan Ved Foundation Subscription', provider: 'Gyan Ved Foundation', category: 'Education' },
  { id: 'IND10308', name: 'Furlenco Subscription', provider: 'Furlenco', category: 'Furniture' },
  { id: 'IND10655', name: 'FITPASS Subscription', provider: 'FITPASS', category: 'Health & Fitness' },
  { id: 'IND11762', name: 'Disney+ Hotstar Subscription', provider: 'Disney+ Hotstar', category: 'Entertainment' },
  { id: 'IND11433', name: 'DDD Advance Boxing Association Subscription', provider: 'DDD Boxing', category: 'Sports' },
  { id: 'IND11105', name: 'BYJUS Subscription', provider: 'BYJUS', category: 'Education' },
  { id: 'IND29190', name: 'Bosna Digital Entertainment Private Limited Subscription', provider: 'Bosna Digital', category: 'Entertainment' },
  { id: 'IND10945', name: 'Bajaj Finserv Health Limited Subscription', provider: 'Bajaj Finserv Health', category: 'Healthcare' },
  { id: 'IND11686', name: 'Azman Edu The Online Educator Subscription', provider: 'Azman Edu', category: 'Education' },
  { id: 'IND11028', name: 'Ashok Book Centre Subscription', provider: 'Ashok Book Centre', category: 'Education' },
  { id: 'IND11203', name: 'APOLLO 24|7 Subscription', provider: 'APOLLO 24|7', category: 'Healthcare' },
  { id: 'IND29485', name: 'Amazon Prime Subscription', provider: 'Amazon Prime', category: 'Entertainment' },
  { id: 'IND12463', name: 'Akshar Vishwa Subscription', provider: 'Akshar Vishwa', category: 'Education' },
  { id: 'IND29191', name: 'Airtel Xstream Play Subscription', provider: 'Airtel Xstream', category: 'Entertainment' },
  { id: 'IND12245', name: 'Acemoney Subscription', provider: 'Acemoney', category: 'Financial' }
];

// Service buckets for better organization
export const SERVICE_BUCKETS = {
  entertainment: {
    name: 'Entertainment & Media',
    services: ['Entertainment', 'Music', 'Audio'],
    description: 'OTT platforms, music streaming, and digital entertainment'
  },
  utilities: {
    name: 'Utility Bills',
    services: ['Utility Bills'],
    description: 'Electricity, gas, water, and municipal services'
  },
  telecom: {
    name: 'Telecom & Internet',
    services: ['Mobile Services', 'Telecom', 'Internet'],
    description: 'Mobile recharges, broadband, and landline bills'
  },
  healthcare: {
    name: 'Health & Wellness',
    services: ['Healthcare', 'Health & Fitness'],
    description: 'Healthcare subscriptions and fitness services'
  },
  education: {
    name: 'Education & Learning',
    services: ['Education'],
    description: 'Online learning platforms and educational services'
  },
  financial: {
    name: 'Financial Services',
    services: ['Financial', 'Insurance'],
    description: 'Banking, insurance, and financial subscriptions'
  },
  lifestyle: {
    name: 'Lifestyle & Others',
    services: ['News', 'Sports', 'Parenting', 'Retail', 'Furniture', 'Social'],
    description: 'News subscriptions, sports, and lifestyle services'
  }
};