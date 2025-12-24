import { Router } from 'express';
import { cyrusApiService } from '../cyrusApiService';
import { CYRUS_OTT_SERVICES, SERVICE_BUCKETS, CYRUS_API_CONFIG } from '../cyrusApiConfig';
import { MOBILE_RECHARGE_PLANS, DTH_RECHARGE_PACKS, BROADBAND_PLANS } from '../rechargeData';
import { verifyFirebaseToken } from '../firebaseAuth';

const router = Router();

// Get all available recharge and bill payment services
router.get('/services', async (req, res) => {
  try {
    console.log('Fetching all services...');
    const services = {
      buckets: SERVICE_BUCKETS,
      ottServices: CYRUS_OTT_SERVICES,
      categories: {
        mobile: CYRUS_API_CONFIG.operators.mobile.map(op => op.name),
        dth: CYRUS_API_CONFIG.operators.dth.map(op => op.name),
        electricity: CYRUS_API_CONFIG.operators.electricity.map(op => op.name),
        gas: CYRUS_API_CONFIG.operators.gas.map(op => op.name),
        water: CYRUS_API_CONFIG.operators.water.map(op => op.name),
        broadband: CYRUS_API_CONFIG.operators.broadband.map(op => op.name),
        insurance: CYRUS_API_CONFIG.operators.insurance.map(op => op.name),
        landline: CYRUS_API_CONFIG.operators.landline.map(op => op.name)
      }
    };
    
    console.log(`Sending services with ${Object.keys(services.buckets).length} buckets and ${services.ottServices.length} OTT services`);
    res.json(services);
  } catch (error) {
    console.error('Error fetching services:', error);
    res.status(500).json({ error: 'Failed to fetch services', message: error.message });
  }
});

// Get operators for a specific service type
router.get('/operators/:serviceType', async (req, res) => {
  try {
    const { serviceType } = req.params;
    console.log(`Fetching operators for service type: ${serviceType}`);
    const operators = await cyrusApiService.getOperators(serviceType);
    console.log(`Found ${operators.count} operators for ${serviceType}`);
    res.json(operators);
  } catch (error) {
    console.error('Error fetching operators:', error);
    res.status(500).json({ error: 'Failed to fetch operators', message: error.message });
  }
});

// Get circles for mobile services
router.get('/circles', async (req, res) => {
  try {
    console.log('Fetching mobile circles...');
    const circles = await cyrusApiService.getCircles();
    console.log(`Found ${circles.count} circles`);
    res.json(circles);
  } catch (error) {
    console.error('Error fetching circles:', error);
    res.status(500).json({ error: 'Failed to fetch circles', message: error.message });
  }
});

// Validate service before payment
router.post('/validate', verifyFirebaseToken, async (req, res) => {
  try {
    const { operator, number, amount, serviceType } = req.body;
    
    const validation = await cyrusApiService.validateService({
      operator,
      number,
      amount,
      serviceType
    });
    
    // Calculate costs
    const costBreakdown = cyrusApiService.calculateTotalCost(amount, serviceType);
    
    res.json({
      ...validation,
      costBreakdown
    });
  } catch (error) {
    res.status(500).json({ error: 'Validation failed' });
  }
});

// Mobile recharge
router.post('/mobile', verifyFirebaseToken, async (req, res) => {
  try {
    const { operator, number, amount, circle, tribeId } = req.body;
    const userId = (req as any).user.uid;
    
    const result = await cyrusApiService.mobileRecharge({
      operator,
      number,
      amount: parseFloat(amount),
      circle,
      tribeId,
      userId
    });
    
    // If this is a tribe recharge, store it for sharing
    if (tribeId) {
      // Here you would integrate with your existing tribe/sharing logic
      // to split costs among tribe members
    }
    
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Mobile recharge failed' });
  }
});

// DTH recharge
router.post('/dth', verifyFirebaseToken, async (req, res) => {
  try {
    const { operator, number, amount, tribeId } = req.body;
    const userId = (req as any).user.uid;
    
    const result = await cyrusApiService.dthRecharge({
      operator,
      number,
      amount: parseFloat(amount),
      tribeId,
      userId
    });
    
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'DTH recharge failed' });
  }
});

// Bill payment
router.post('/bill/:serviceType', verifyFirebaseToken, async (req, res) => {
  try {
    const { serviceType } = req.params;
    const { operator, accountNumber, amount, tribeId, additionalParams } = req.body;
    const userId = (req as any).user.uid;
    
    const result = await cyrusApiService.billPayment({
      serviceType: serviceType as any,
      operator,
      accountNumber,
      amount: parseFloat(amount),
      tribeId,
      userId,
      additionalParams
    });
    
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: `${serviceType} bill payment failed` });
  }
});

// OTT subscription payment
router.post('/ott-subscription', verifyFirebaseToken, async (req, res) => {
  try {
    const { serviceId, accountNumber, amount, tribeId } = req.body;
    const userId = (req as any).user.uid;
    
    const result = await cyrusApiService.ottSubscriptionPayment({
      serviceId,
      accountNumber,
      amount: parseFloat(amount),
      tribeId,
      userId
    });
    
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'OTT subscription payment failed' });
  }
});

// Get service plans
router.get('/plans/:operator/:serviceType', async (req, res) => {
  try {
    const { operator, serviceType } = req.params;
    let plans = [];
    
    // Return authentic plans based on service type and operator
    switch (serviceType) {
      case 'mobile':
        plans = MOBILE_RECHARGE_PLANS[operator as keyof typeof MOBILE_RECHARGE_PLANS] || [];
        break;
      case 'dth':
        plans = DTH_RECHARGE_PACKS[operator as keyof typeof DTH_RECHARGE_PACKS] || [];
        break;
      case 'broadband':
        plans = BROADBAND_PLANS[operator as keyof typeof BROADBAND_PLANS] || [];
        break;
      default:
        plans = [];
    }
    
    res.json({
      status: 'success',
      operator,
      serviceType,
      plans,
      count: plans.length
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch service plans' });
  }
});

// Calculate cost breakdown
router.post('/calculate-cost', async (req, res) => {
  try {
    const { amount, serviceType } = req.body;
    const costBreakdown = cyrusApiService.calculateTotalCost(parseFloat(amount), serviceType);
    res.json(costBreakdown);
  } catch (error) {
    res.status(500).json({ error: 'Failed to calculate cost' });
  }
});

export default router;