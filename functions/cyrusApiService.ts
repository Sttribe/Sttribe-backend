import { CYRUS_API_CONFIG, CYRUS_OTT_SERVICES } from './cyrusApiConfig';

export class CyrusApiService {
  private apiKey: string;
  private baseUrl: string;

  constructor() {
    this.apiKey = process.env.CYRUS_API_KEY || '';
    this.baseUrl = CYRUS_API_CONFIG.baseUrl;
  }

  private async makeRequest(endpoint: string, data: any = {}) {
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
          'Accept': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        throw new Error(`Cyrus API error: ${response.status} ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Cyrus API request failed:', error);
      throw error;
    }
  }

  // Get available operators for a service type
  async getOperators(serviceType: string) {
    // Return authentic Indian operators based on service type
    const operators = CYRUS_API_CONFIG.operators[serviceType as keyof typeof CYRUS_API_CONFIG.operators];
    
    if (!operators) {
      // Return empty array instead of throwing error for unsupported service types
      return {
        status: 'success',
        data: [],
        count: 0,
        message: `No operators found for service type: ${serviceType}`
      };
    }
    
    return {
      status: 'success',
      data: operators,
      count: operators.length
    };
  }

  // Get available circles for mobile services
  async getCircles() {
    return {
      status: 'success',
      data: CYRUS_API_CONFIG.circles,
      count: CYRUS_API_CONFIG.circles.length
    };
  }

  // Validate service details before payment
  async validateService(serviceData: {
    operator: string;
    number: string;
    amount?: number;
    serviceType: string;
  }) {
    return this.makeRequest(CYRUS_API_CONFIG.endpoints.validateService, serviceData);
  }

  // Mobile recharge
  async mobileRecharge(rechargeData: {
    operator: string;
    number: string;
    amount: number;
    circle: string;
    tribeId?: string;
    userId: string;
  }) {
    const response = await this.makeRequest(CYRUS_API_CONFIG.endpoints.mobileRecharge, {
      operator: rechargeData.operator,
      number: rechargeData.number,
      amount: rechargeData.amount,
      circle: rechargeData.circle,
      user_reference: `${rechargeData.userId}_${Date.now()}`
    });

    // Calculate platform margin
    const margin = CYRUS_API_CONFIG.serviceCategories.postpaid.margin;
    const totalAmount = rechargeData.amount + margin;

    return {
      ...response,
      platformFee: margin,
      totalAmount,
      serviceType: 'mobile_recharge'
    };
  }

  // DTH recharge
  async dthRecharge(rechargeData: {
    operator: string;
    number: string;
    amount: number;
    tribeId?: string;
    userId: string;
  }) {
    const response = await this.makeRequest(CYRUS_API_CONFIG.endpoints.dthRecharge, {
      operator: rechargeData.operator,
      number: rechargeData.number,
      amount: rechargeData.amount,
      user_reference: `${rechargeData.userId}_${Date.now()}`
    });

    const margin = CYRUS_API_CONFIG.serviceCategories.subscription.margin;
    const totalAmount = rechargeData.amount + (rechargeData.amount * margin / 100);

    return {
      ...response,
      platformFee: rechargeData.amount * margin / 100,
      totalAmount,
      serviceType: 'dth_recharge'
    };
  }

  // Bill payment (electricity, gas, water, etc.)
  async billPayment(billData: {
    serviceType: 'electricity' | 'gas' | 'water' | 'broadband' | 'landline' | 'insurance';
    operator: string;
    accountNumber: string;
    amount: number;
    tribeId?: string;
    userId: string;
    additionalParams?: any;
  }) {
    const endpoint = CYRUS_API_CONFIG.endpoints[billData.serviceType];
    
    const response = await this.makeRequest(endpoint, {
      operator: billData.operator,
      account_number: billData.accountNumber,
      amount: billData.amount,
      user_reference: `${billData.userId}_${Date.now()}`,
      ...billData.additionalParams
    });

    const serviceConfig = CYRUS_API_CONFIG.serviceCategories[billData.serviceType];
    const platformFee = serviceConfig.isPercentage 
      ? billData.amount * serviceConfig.margin / 100
      : serviceConfig.margin;
    
    const totalAmount = billData.amount + platformFee;

    return {
      ...response,
      platformFee,
      totalAmount,
      serviceType: `${billData.serviceType}_bill`,
      category: serviceConfig.category
    };
  }

  // OTT subscription payment
  async ottSubscriptionPayment(subscriptionData: {
    serviceId: string;
    accountNumber: string;
    amount: number;
    tribeId?: string;
    userId: string;
  }) {
    const ottService = CYRUS_OTT_SERVICES.find(service => service.id === subscriptionData.serviceId);
    
    if (!ottService) {
      throw new Error('OTT service not found');
    }

    const response = await this.makeRequest(CYRUS_API_CONFIG.endpoints.ottSubscription, {
      service_id: subscriptionData.serviceId,
      account_number: subscriptionData.accountNumber,
      amount: subscriptionData.amount,
      user_reference: `${subscriptionData.userId}_${Date.now()}`
    });

    const serviceConfig = CYRUS_API_CONFIG.serviceCategories.subscription;
    const platformFee = subscriptionData.amount * serviceConfig.margin / 100;
    const totalAmount = subscriptionData.amount + platformFee;

    return {
      ...response,
      platformFee,
      totalAmount,
      serviceType: 'ott_subscription',
      ottService,
      category: ottService.category
    };
  }

  // Get service plans for an operator
  async getServicePlans(operator: string, serviceType: string) {
    return this.makeRequest('/plans', {
      operator,
      service_type: serviceType
    });
  }

  // Calculate total cost with platform fee
  calculateTotalCost(amount: number, serviceType: string): {
    baseAmount: number;
    platformFee: number;
    totalAmount: number;
    category: string;
  } {
    const serviceConfig = CYRUS_API_CONFIG.serviceCategories[serviceType];
    
    if (!serviceConfig) {
      return {
        baseAmount: amount,
        platformFee: 0,
        totalAmount: amount,
        category: 'Unknown'
      };
    }

    const platformFee = serviceConfig.isPercentage 
      ? amount * serviceConfig.margin / 100
      : serviceConfig.margin;
    
    return {
      baseAmount: amount,
      platformFee,
      totalAmount: amount + platformFee,
      category: serviceConfig.category
    };
  }
}

export const cyrusApiService = new CyrusApiService();