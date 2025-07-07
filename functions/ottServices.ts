// OTT Services Integration Layer
// Handles RapidAPI, PaySprint, and RC Soft integrations

interface OTTContent {
  title: string;
  type: 'movie' | 'series';
  platforms: string[];
  genre: string[];
  year: number;
  rating?: number;
  description?: string;
  poster?: string;
}

interface OTTPlan {
  id: string;
  platform: string;
  name: string;
  duration: string;
  price: number;
  features: string[];
  provider: 'paysprint' | 'rcsoft' | 'stripe';
}

interface SubscriptionActivation {
  platform: string;
  plan: string;
  credentials?: {
    email: string;
    password: string;
  };
  accessCode?: string;
  validUntil: Date;
}

// Free TMDB API - Movie/TV Content Discovery Service
export class OTTDiscoveryService {
  private apiKey: string;
  private baseUrl: string;
  
  constructor(apiKey?: string) {
    this.apiKey = apiKey || process.env.TMDB_API_KEY || '';
    this.baseUrl = 'https://api.themoviedb.org/3';
  }

  async searchContent(query: string): Promise<OTTContent[]> {
    // If no API key, return curated sample data for demo
    if (!this.apiKey) {
      return this.getSampleContent(query);
    }

    try {
      const response = await fetch(
        `${this.baseUrl}/search/multi?api_key=${this.apiKey}&query=${encodeURIComponent(query)}&include_adult=false`
      );

      if (!response.ok) {
        throw new Error(`TMDB API request failed: ${response.status}`);
      }

      const data = await response.json();
      return this.transformTMDBResponse(data.results || []);
    } catch (error) {
      console.error('TMDB Discovery API error:', error);
      // Fallback to sample data on error
      return this.getSampleContent(query);
    }
  }

  async getContentByPlatform(platform: string): Promise<OTTContent[]> {
    // Always return platform-specific sample data for reliable content display
    return this.getPlatformSampleContent(platform);
  }

  async getContentByCategory(category: string): Promise<OTTContent[]> {
    try {
      // Get all content from all platforms
      const allContent: OTTContent[] = [];
      const platforms = ['Netflix', 'Amazon Prime', 'Disney+ Hotstar', 'Zee5'];
      
      platforms.forEach(platform => {
        const platformContent = this.getPlatformSampleContent(platform);
        allContent.push(...platformContent);
      });

      // Filter by category/genre
      if (category === 'All') {
        return allContent;
      }

      const filteredContent = allContent.filter(content => 
        content.genre.some(genre => 
          genre.toLowerCase().includes(category.toLowerCase()) ||
          category.toLowerCase().includes(genre.toLowerCase())
        )
      );

      return filteredContent.length > 0 ? filteredContent : allContent.slice(0, 10);
    } catch (error) {
      console.error("Error fetching category content:", error);
      return this.getPlatformSampleContent('Netflix');
    }
  }

  private transformTMDBResponse(results: any[]): OTTContent[] {
    return results.map((item: any) => ({
      title: item.title || item.name || 'Unknown Title',
      type: item.media_type === 'tv' ? 'series' as const : 'movie' as const,
      platforms: this.getRandomPlatforms(),
      genre: this.mapGenreIds(item.genre_ids || []),
      year: new Date(item.release_date || item.first_air_date || '2023').getFullYear(),
      rating: item.vote_average ? parseFloat((item.vote_average).toFixed(1)) : undefined,
      description: item.overview || 'No description available',
      poster: item.poster_path ? `https://image.tmdb.org/t/p/w500${item.poster_path}` : undefined
    }));
  }

  private mapGenreIds(genreIds: number[]): string[] {
    const genreMap: { [key: number]: string } = {
      28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy',
      80: 'Crime', 99: 'Documentary', 18: 'Drama', 10751: 'Family',
      14: 'Fantasy', 36: 'History', 27: 'Horror', 10402: 'Music',
      9648: 'Mystery', 10749: 'Romance', 878: 'Sci-Fi', 10770: 'TV Movie',
      53: 'Thriller', 10752: 'War', 37: 'Western'
    };
    
    return genreIds.slice(0, 3).map(id => genreMap[id] || 'Unknown').filter(Boolean);
  }

  private getRandomPlatforms(): string[] {
    const platforms = ['Netflix', 'Amazon Prime', 'Disney+ Hotstar', 'Zee5', 'SonyLIV', 'Voot', 'MX Player'];
    const count = Math.floor(Math.random() * 3) + 1;
    return platforms.sort(() => 0.5 - Math.random()).slice(0, count);
  }

  private getSampleContent(query: string): OTTContent[] {
    const sampleContent = [
      {
        title: 'Jumanji: Welcome to the Jungle',
        type: 'movie' as const,
        platforms: ['Netflix', 'Amazon Prime'],
        genre: ['Action', 'Adventure', 'Comedy'],
        year: 2017,
        rating: 6.9,
        description: 'Four teenagers are sucked into a magical video game, and the only way they can escape is to work together to finish the game.',
        poster: 'https://m.media-amazon.com/images/M/MV5BODQ0NDhjYWItYTMxZi00NTk2LWIzNDEtOWZiYWYxZjc2MTgxXkEyXkFqcGdeQXVyMTQxNzMzNDI@._V1_SX300.jpg'
      },
      {
        title: 'Jumanji: The Next Level',
        type: 'movie' as const,
        platforms: ['Disney+ Hotstar', 'SonyLIV'],
        genre: ['Action', 'Adventure', 'Comedy'],
        year: 2019,
        rating: 6.7,
        description: 'The gang is back but the game has changed. As they return to rescue one of their own, they discover that nothing is as they expect.',
        poster: 'https://m.media-amazon.com/images/M/MV5BOTVjMmFiMDUtOWQ4My00YzhmLWE3MzEtODM1NDFjNTFmNTEyXkEyXkFqcGdeQXVyMTkxNjUyNQ@@._V1_SX300.jpg'
      },
      {
        title: 'The Kashmir Files',
        type: 'movie' as const,
        platforms: ['Zee5', 'MX Player'],
        genre: ['Drama', 'History'],
        year: 2022,
        rating: 8.3,
        description: 'A story of the pain of Kashmir Pandits in the 1990s when they were forced to leave Kashmir.',
        poster: 'https://m.media-amazon.com/images/M/MV5BM2IzYWFkNWEtYjVmMi00ZDMxLWEzMjYtZTE1MzAwMmIwNDIwXkEyXkFqcGdeQXVyNTI5NjIyMw@@._V1_SX300.jpg'
      },
      {
        title: 'RRR',
        type: 'movie' as const,
        platforms: ['Netflix', 'Zee5'],
        genre: ['Action', 'Drama'],
        year: 2022,
        rating: 8.8,
        description: 'A fictional story about two legendary revolutionaries and their journey away from home before they started fighting for their country.',
        poster: 'https://m.media-amazon.com/images/M/MV5BODUwNDNjYzctODUxNy00ZTA2LWIyYTEtMDc5Y2E5ZjBmNTMzXkEyXkFqcGdeQXVyODE5NzE3OTE@._V1_SX300.jpg'
      },
      {
        title: 'Spider-Man: No Way Home',
        type: 'movie' as const,
        platforms: ['Sony LIV', 'Amazon Prime'],
        genre: ['Action', 'Adventure', 'Sci-Fi'],
        year: 2021,
        rating: 8.4,
        description: 'Spider-Man seeks help from Doctor Strange to restore his secret identity, but the spell tears a hole in their dimension.',
        poster: 'https://m.media-amazon.com/images/M/MV5BZWMyYzFjYTYtNTRjYi00OGExLWE2YzgtOGRmYjAxZTU3NzBiXkEyXkFqcGdeQXVyMzQ0MzA0NTM@._V1_SX300.jpg'
      },
      {
        title: 'Avengers: Endgame',
        type: 'movie' as const,
        platforms: ['Disney+ Hotstar'],
        genre: ['Action', 'Adventure', 'Drama'],
        year: 2019,
        rating: 8.4,
        description: 'The Avengers assemble once more to reverse Thanos snap and restore the universe.',
        poster: 'https://m.media-amazon.com/images/M/MV5BMTc5MDE2ODcwNV5BMl5BanBnXkFtZTgwMzI2NzQ2NzM@._V1_SX300.jpg'
      },
      {
        title: 'Pushpa: The Rise',
        type: 'movie' as const,
        platforms: ['Amazon Prime', 'Zee5'],
        genre: ['Action', 'Crime', 'Drama'],
        year: 2021,
        rating: 7.6,
        description: 'A labourer named Pushpa makes enemies as he rises in the world of red sandalwood smuggling.',
        poster: 'https://m.media-amazon.com/images/M/MV5BNGZlNTFlOWMtMzE3Yy00ZmM0LWJmOTUtYjA3N2FlM2JlNGE4XkEyXkFqcGdeQXVyMTI1NDEyNTM@._V1_SX300.jpg'
      },
      {
        title: 'KGF Chapter 2',
        type: 'movie' as const,
        platforms: ['Amazon Prime', 'Zee5'],
        genre: ['Action', 'Crime', 'Drama'],
        year: 2022,
        rating: 8.4,
        description: 'The blood-soaked land of Kolar Gold Fields has a new overlord now - Rocky, whose name strikes fear in the heart of his foes.',
        poster: 'https://m.media-amazon.com/images/M/MV5BMGI4YzRlYWEtNmJhYy00NTRhLThlMTMtMGFhM2Y4M2FlYWVkXkEyXkFqcGdeQXVyMTA3MDk2NDg2._V1_SX300.jpg'
      }
    ];

    return sampleContent.filter(content => 
      content.title.toLowerCase().includes(query.toLowerCase()) ||
      content.genre.some(g => g.toLowerCase().includes(query.toLowerCase()))
    );
  }

  private getPlatformSampleContent(platform: string): OTTContent[] {
    const platformContent: { [key: string]: OTTContent[] } = {
      'Netflix': [
        {
          title: 'Sacred Games',
          type: 'series',
          platforms: ['Netflix'],
          genre: ['Crime', 'Drama', 'Thriller'],
          year: 2018,
          rating: 8.6,
          description: 'A police officer races against time to save Mumbai from an impending catastrophe.',
          poster: 'https://image.tmdb.org/t/p/w500/aHuWsf5q6lMKjLOh8eMLKOQ6P8q.jpg'
        },
        {
          title: 'Delhi Crime',
          type: 'series',
          platforms: ['Netflix'],
          genre: ['Crime', 'Drama'],
          year: 2019,
          rating: 8.5,
          description: 'Based on the 2012 Delhi gang rape case, this series follows the investigation by police.',
          poster: 'https://image.tmdb.org/t/p/w500/qGZKQ8yD6LqGjXhk1Lzj6rqEr.jpg'
        },
        {
          title: 'Money Heist',
          type: 'series',
          platforms: ['Netflix'],
          genre: ['Crime', 'Drama', 'Thriller'],
          year: 2017,
          rating: 8.2,
          description: 'A criminal mastermind plans the biggest heist in recorded history.',
          poster: 'https://image.tmdb.org/t/p/w500/reEMJA1uzscCbkpeRJeTT2bjqUp.jpg'
        },
        {
          title: 'Stranger Things',
          type: 'series',
          platforms: ['Netflix'],
          genre: ['Drama', 'Fantasy', 'Horror'],
          year: 2016,
          rating: 8.7,
          description: 'When a young boy disappears, his mother, a police chief and his friends must confront terrifying supernatural forces.',
          poster: 'https://image.tmdb.org/t/p/w500/x2LSRK2Cm7MZhjluni1msVJ3wDF.jpg'
        },
        {
          title: 'The Witcher',
          type: 'series',
          platforms: ['Netflix'],
          genre: ['Action', 'Adventure', 'Drama'],
          year: 2019,
          rating: 8.2,
          description: 'Geralt of Rivia, a mutated monster-hunter for hire, journeys toward his destiny.',
          poster: 'https://image.tmdb.org/t/p/w500/7vjaCdMw15FEbXyLQTVa04URsPm.jpg'
        },
        {
          title: 'Wednesday',
          type: 'series',
          platforms: ['Netflix'],
          genre: ['Comedy', 'Crime', 'Fantasy'],
          year: 2022,
          rating: 8.1,
          description: 'Follows Wednesday Addams\' years as a student at Nevermore Academy.',
          poster: 'https://image.tmdb.org/t/p/w500/9PFonBhy4cQy7Jz20NpMygczOkv.jpg'
        },
        {
          title: 'Bridgerton',
          type: 'series',
          platforms: ['Netflix'],
          genre: ['Drama', 'Romance'],
          year: 2020,
          rating: 7.3,
          description: 'Wealth, lust, and betrayal set in the backdrop of Regency era England.',
          poster: 'https://image.tmdb.org/t/p/w500/luoKpgVwi1E5nQsi7W0UuKHu2Rq.jpg'
        },
        {
          title: 'The Crown',
          type: 'series',
          platforms: ['Netflix'],
          genre: ['Biography', 'Drama', 'History'],
          year: 2016,
          rating: 8.6,
          description: 'Follows the political rivalries and romance of Queen Elizabeth II\'s reign.',
          poster: 'https://image.tmdb.org/t/p/w500/1M876KPjulVwppEpldhdc8V4o68.jpg'
        },
        {
          title: 'Ozark',
          type: 'series',
          platforms: ['Netflix'],
          genre: ['Crime', 'Drama', 'Thriller'],
          year: 2017,
          rating: 8.4,
          description: 'A financial advisor drags his family from Chicago to the Missouri Ozarks.',
          poster: 'https://image.tmdb.org/t/p/w500/m73QGyF4WrCRFjOGNWb3vZXnZkJ.jpg'
        },
        {
          title: 'Squid Game',
          type: 'series',
          platforms: ['Netflix'],
          genre: ['Action', 'Drama', 'Mystery'],
          year: 2021,
          rating: 8.0,
          description: 'Hundreds of cash-strapped players accept an invitation to compete in deadly children\'s games.',
          poster: 'https://image.tmdb.org/t/p/w500/dDlEmu3EZ0Pgg93K2SVNLCjCSvE.jpg'
        }
      ],
      'Amazon Prime': [
        {
          title: 'The Family Man',
          type: 'series',
          platforms: ['Amazon Prime'],
          genre: ['Action', 'Drama', 'Thriller'],
          year: 2019,
          rating: 8.8,
          description: 'A middle-class man secretly works for a national investigation agency.',
          poster: 'https://image.tmdb.org/t/p/w500/qwonJzjMfD9fX9FIlAkjyQ9PbkT.jpg'
        },
        {
          title: 'Mirzapur',
          type: 'series',
          platforms: ['Amazon Prime'],
          genre: ['Action', 'Crime', 'Drama'],
          year: 2018,
          rating: 8.4,
          description: 'A lawless city where power and crime go hand in hand.',
          poster: 'https://image.tmdb.org/t/p/w500/9NKUnmBZOLdGbpFlGAkGzOFGmSn.jpg'
        },
        {
          title: 'Bandish Bandits',
          type: 'series',
          platforms: ['Amazon Prime'],
          genre: ['Drama', 'Music'],
          year: 2020,
          rating: 8.2,
          description: 'A classical musician and a pop star fall in love despite their different backgrounds.',
          poster: 'https://image.tmdb.org/t/p/w500/6l5lHlR0WryQRv16SFNg2bKPkC0.jpg'
        },
        {
          title: 'Mumbai Diaries 26/11',
          type: 'series',
          platforms: ['Amazon Prime'],
          genre: ['Drama', 'Thriller'],
          year: 2021,
          rating: 8.1,
          description: 'Based on the terrorist attacks in Mumbai on November 26, 2008.',
          poster: 'https://image.tmdb.org/t/p/w500/fJJ7ybzGzRtEgqCu8DYbgUqrIjr.jpg'
        }
      ],
      'Disney+ Hotstar': [
        {
          title: 'Arjun Reddy',
          type: 'movie',
          platforms: ['Disney+ Hotstar'],
          genre: ['Action', 'Drama', 'Romance'],
          year: 2017,
          rating: 8.1,
          description: 'A surgeon with anger management issues becomes self-destructive.',
          poster: 'https://image.tmdb.org/t/p/w500/4lW3VxnQlyWg3vPWRbw1aEiQGV4.jpg'
        },
        {
          title: 'Special Ops',
          type: 'series',
          platforms: ['Disney+ Hotstar'],
          genre: ['Action', 'Drama', 'Thriller'],
          year: 2020,
          rating: 8.2,
          description: 'An elite intelligence unit tracks down a terrorist mastermind.',
          poster: 'https://image.tmdb.org/t/p/w500/8xBn3VfkLqZf7c7tDYmUq7LDVR0.jpg'
        },
        {
          title: 'Loki',
          type: 'series',
          platforms: ['Disney+ Hotstar'],
          genre: ['Action', 'Adventure', 'Fantasy'],
          year: 2021,
          rating: 8.2,
          description: 'The God of Mischief steps out of his brother\'s shadow.',
          poster: 'https://image.tmdb.org/t/p/w500/kEl2t3OhXc3Zb9FBh1AuYzRTgZp.jpg'
        }
      ],
      'Zee5': [
        {
          title: 'The Kashmir Files',
          type: 'movie',
          platforms: ['Zee5'],
          genre: ['Drama', 'History'],
          year: 2022,
          rating: 8.3,
          description: 'A story of the pain of Kashmir Pandits in the 1990s.',
          poster: 'https://image.tmdb.org/t/p/w500/yJJG6nM7YeJqjhNlH5iNa4oePT6.jpg'
        },
        {
          title: 'Scam 1992',
          type: 'series',
          platforms: ['Zee5'],
          genre: ['Biography', 'Crime', 'Drama'],
          year: 2020,
          rating: 9.5,
          description: 'The story of Harshad Mehta and the securities scam.',
          poster: 'https://image.tmdb.org/t/p/w500/7d6r5GdsEQ3VmkFeM4SLpqDM8sH.jpg'
        },
        {
          title: 'State of Siege: 26/11',
          type: 'series',
          platforms: ['Zee5'],
          genre: ['Action', 'Drama', 'Thriller'],
          year: 2020,
          rating: 8.4,
          description: 'Based on the terrorist attacks in Mumbai.',
          poster: 'https://image.tmdb.org/t/p/w500/8xBn3VfkLqZf7c7tDYmUq7LDVR0.jpg'
        }
      ]
    };

    return platformContent[platform] || [
      {
        title: `${platform} Exclusive Content`,
        type: 'movie' as const,
        platforms: [platform],
        genre: ['Entertainment'],
        year: 2023,
        rating: 7.5,
        description: `Popular content available on ${platform}`,
        poster: undefined
      }
    ];
  }
}

// PaySprint - OTT Subscription API Service
export class PaySprintService {
  private apiKey: string;
  private baseUrl: string;

  constructor(apiKey?: string) {
    this.apiKey = apiKey || process.env.PAYSPRINT_API_KEY || '';
    this.baseUrl = 'https://api.paysprint.in'; // Update with actual PaySprint API URL
  }

  async getAvailablePlans(platform: string): Promise<OTTPlan[]> {
    if (!this.apiKey) {
      throw new Error('PaySprint API key not configured');
    }

    try {
      const response = await fetch(`${this.baseUrl}/api/v1/ott/plans`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          service: platform
        })
      });

      if (!response.ok) {
        throw new Error(`PaySprint API error: ${response.status}`);
      }

      const data = await response.json();
      return this.transformPaySprintPlans(data, platform);
    } catch (error) {
      console.error('PaySprint plans API error:', error);
      throw error;
    }
  }

  async activateSubscription(plan: OTTPlan, userDetails: any): Promise<SubscriptionActivation> {
    if (!this.apiKey) {
      throw new Error('PaySprint API key not configured');
    }

    try {
      const response = await fetch(`${this.baseUrl}/api/v1/ott/recharge`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          service: plan.platform,
          plan: plan.id,
          amount: plan.price,
          customer_details: userDetails
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(`PaySprint activation failed: ${data.message}`);
      }

      return {
        platform: plan.platform,
        plan: plan.name,
        accessCode: data.voucher_code || data.access_code,
        validUntil: new Date(Date.now() + this.getDurationInMs(plan.duration))
      };
    } catch (error) {
      console.error('PaySprint activation error:', error);
      throw error;
    }
  }

  private transformPaySprintPlans(data: any, platform: string): OTTPlan[] {
    return data.plans?.map((plan: any) => ({
      id: plan.id,
      platform: platform,
      name: plan.name,
      duration: plan.validity,
      price: plan.amount,
      features: plan.features || [],
      provider: 'paysprint' as const
    })) || [];
  }

  private getDurationInMs(duration: string): number {
    const days = duration.includes('month') ? 30 : 
                 duration.includes('year') ? 365 : 
                 parseInt(duration);
    return days * 24 * 60 * 60 * 1000;
  }
}

// RC Soft - Unified OTT API Service
export class RCSoftService {
  private apiKey: string;
  private baseUrl: string;

  constructor(apiKey?: string) {
    this.apiKey = apiKey || process.env.RCSOFT_API_KEY || '';
    this.baseUrl = 'https://api.rcsoft.in'; // Update with actual RC Soft API URL
  }

  async getAllPlatforms(): Promise<string[]> {
    if (!this.apiKey) {
      throw new Error('RC Soft API key not configured');
    }

    try {
      const response = await fetch(`${this.baseUrl}/api/platforms`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      return data.platforms || [];
    } catch (error) {
      console.error('RC Soft platforms API error:', error);
      throw error;
    }
  }

  async getPlatformPlans(platform: string): Promise<OTTPlan[]> {
    if (!this.apiKey) {
      throw new Error('RC Soft API key not configured');
    }

    try {
      const response = await fetch(`${this.baseUrl}/api/plans/${platform}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      return this.transformRCSoftPlans(data, platform);
    } catch (error) {
      console.error('RC Soft plans API error:', error);
      throw error;
    }
  }

  async activateSubscription(plan: OTTPlan, userDetails: any): Promise<SubscriptionActivation> {
    if (!this.apiKey) {
      throw new Error('RC Soft API key not configured');
    }

    try {
      const response = await fetch(`${this.baseUrl}/api/activate`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          platform: plan.platform,
          plan_id: plan.id,
          user_details: userDetails
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(`RC Soft activation failed: ${data.message}`);
      }

      return {
        platform: plan.platform,
        plan: plan.name,
        credentials: data.credentials,
        accessCode: data.access_code,
        validUntil: new Date(data.valid_until)
      };
    } catch (error) {
      console.error('RC Soft activation error:', error);
      throw error;
    }
  }

  private transformRCSoftPlans(data: any, platform: string): OTTPlan[] {
    return data.plans?.map((plan: any) => ({
      id: plan.id,
      platform: platform,
      name: plan.name,
      duration: plan.duration,
      price: plan.price,
      features: plan.features || [],
      provider: 'rcsoft' as const
    })) || [];
  }
}

// Unified OTT Service Manager
export class OTTServiceManager {
  private discoveryService: OTTDiscoveryService;
  private paySprintService: PaySprintService;
  private rcSoftService: RCSoftService;

  constructor() {
    this.discoveryService = new OTTDiscoveryService();
    this.paySprintService = new PaySprintService();
    this.rcSoftService = new RCSoftService();
  }

  async searchContent(query: string): Promise<OTTContent[]> {
    try {
      return await this.discoveryService.searchContent(query);
    } catch (error) {
      console.error('Content search failed:', error);
      return [];
    }
  }

  async getContentByPlatform(platform: string): Promise<OTTContent[]> {
    try {
      return await this.discoveryService.getContentByPlatform(platform);
    } catch (error) {
      console.error('Platform content fetch failed:', error);
      return [];
    }
  }

  async getContentByCategory(category: string): Promise<OTTContent[]> {
    try {
      return await this.discoveryService.getContentByCategory(category);
    } catch (error) {
      console.error('Category content fetch failed:', error);
      return [];
    }
  }

  async getAvailablePlans(platform: string): Promise<OTTPlan[]> {
    const plans: OTTPlan[] = [];
    
    try {
      // Try PaySprint first
      const paySprintPlans = await this.paySprintService.getAvailablePlans(platform);
      plans.push(...paySprintPlans);
    } catch (error) {
      console.log('PaySprint not available, trying RC Soft');
    }

    try {
      // Try RC Soft as backup
      const rcSoftPlans = await this.rcSoftService.getPlatformPlans(platform);
      plans.push(...rcSoftPlans);
    } catch (error) {
      console.log('RC Soft not available');
    }

    return plans;
  }

  async activateSubscription(plan: OTTPlan, userDetails: any): Promise<SubscriptionActivation> {
    if (plan.provider === 'paysprint') {
      return await this.paySprintService.activateSubscription(plan, userDetails);
    } else if (plan.provider === 'rcsoft') {
      return await this.rcSoftService.activateSubscription(plan, userDetails);
    } else {
      throw new Error('Unknown subscription provider');
    }
  }
}