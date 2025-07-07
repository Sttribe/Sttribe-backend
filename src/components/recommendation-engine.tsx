import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { 
  Star, 
  TrendingUp, 
  Heart, 
  Play, 
  Clock, 
  Users, 
  Sparkles,
  ThumbsUp,
  MessageCircle
} from "lucide-react";
import { apiRequest, queryClient } from "../lib/queryClient";
import { useToast } from "../hooks/use-toast";

interface RecommendationEngineProps {
  tribeId?: string;
}

export function RecommendationEngine({ tribeId }: RecommendationEngineProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();

  const { data: recommendations } = useQuery({
    queryKey: ["/api/recommendations", tribeId],
  });

  const { data: trendingContent } = useQuery({
    queryKey: ["/api/content/trending"],
  });

  const { data: personalizedSuggestions } = useQuery({
    queryKey: ["/api/recommendations/personalized"],
  });

  const addRecommendationMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", "/api/recommendations", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/recommendations"] });
      toast({
        title: "Recommendation Added!",
        description: "Your suggestion has been shared with the tribe.",
      });
    },
  });

  const mockTrendingShows = [
    {
      id: "1",
      title: "The Bear",
      platform: "Hulu",
      genre: "Comedy-Drama",
      rating: 4.8,
      description: "A young chef returns to Chicago to run his deceased brother's restaurant.",
      image: "🐻",
      trending: true,
      watchTime: "30min episodes"
    },
    {
      id: "2", 
      title: "House of the Dragon",
      platform: "HBO Max",
      genre: "Fantasy",
      rating: 4.6,
      description: "The Targaryen civil war, set 200 years before Game of Thrones.",
      image: "🐉",
      trending: true,
      watchTime: "60min episodes"
    },
    {
      id: "3",
      title: "Stranger Things 4",
      platform: "Netflix",
      genre: "Sci-Fi Horror",
      rating: 4.7,
      description: "The gang faces their most terrifying threat yet in Hawkins.",
      image: "👹",
      trending: true,
      watchTime: "75min episodes"
    }
  ];

  const mockPersonalized = [
    {
      id: "4",
      title: "Ted Lasso",
      platform: "Apple TV+",
      genre: "Comedy",
      rating: 4.9,
      description: "An American football coach moves to England to coach soccer.",
      image: "⚽",
      reason: "Based on your love for feel-good comedies",
      matchPercentage: 95
    },
    {
      id: "5",
      title: "The Mandalorian",
      platform: "Disney+",
      genre: "Sci-Fi Adventure",
      rating: 4.5,
      description: "A lone bounty hunter travels the outer reaches of the galaxy.",
      image: "🚀",
      reason: "Perfect for family viewing",
      matchPercentage: 88
    }
  ];

  const mockTribeRecommendations = [
    {
      id: "rec1",
      contentTitle: "The Office",
      platform: "Netflix",
      user: { firstName: "Sarah", profileImageUrl: null },
      rating: 5,
      reason: "Perfect for background watching during family time!",
      createdAt: new Date().toISOString(),
      likes: 3
    },
    {
      id: "rec2", 
      contentTitle: "Breaking Bad",
      platform: "Netflix",
      user: { firstName: "Mike", profileImageUrl: null },
      rating: 5,
      reason: "Incredible drama series, must watch!",
      createdAt: new Date().toISOString(),
      likes: 2
    }
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-600" />
            Smart Content Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="trending" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="trending" className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Trending
              </TabsTrigger>
              <TabsTrigger value="personalized" className="flex items-center gap-2">
                <Heart className="w-4 h-4" />
                For You
              </TabsTrigger>
              <TabsTrigger value="tribe" className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                Tribe Picks
              </TabsTrigger>
            </TabsList>

            <TabsContent value="trending" className="space-y-4 mt-4">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-5 h-5 text-red-500" />
                <h3 className="font-semibold">What's Hot Right Now</h3>
                <Badge className="bg-red-100 text-red-800">Live</Badge>
              </div>
              
              <div className="grid gap-4">
                {mockTrendingShows.map((show) => (
                  <Card key={show.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex gap-4">
                        <div className="text-4xl">{show.image}</div>
                        <div className="flex-1">
                          <div className="flex items-start justify-between">
                            <div>
                              <h4 className="font-semibold text-lg">{show.title}</h4>
                              <div className="flex items-center gap-2 mt-1">
                                <Badge variant="secondary">{show.platform}</Badge>
                                <Badge variant="outline">{show.genre}</Badge>
                                <div className="flex items-center gap-1">
                                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                  <span className="text-sm font-medium">{show.rating}</span>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Clock className="w-4 h-4 text-gray-500" />
                              <span className="text-sm text-gray-600">{show.watchTime}</span>
                            </div>
                          </div>
                          <p className="text-gray-600 mt-2 text-sm">{show.description}</p>
                          <div className="flex gap-2 mt-3">
                            <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                              <Play className="w-4 h-4 mr-1" />
                              Recommend to Tribe
                            </Button>
                            <Button size="sm" variant="outline">
                              <Heart className="w-4 h-4 mr-1" />
                              Save for Later
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="personalized" className="space-y-4 mt-4">
              <div className="flex items-center gap-2 mb-4">
                <Heart className="w-5 h-5 text-pink-500" />
                <h3 className="font-semibold">Tailored Just for You</h3>
                <Badge className="bg-pink-100 text-pink-800">AI Powered</Badge>
              </div>
              
              <div className="grid gap-4">
                {mockPersonalized.map((show) => (
                  <Card key={show.id} className="hover:shadow-md transition-shadow border-l-4 border-l-pink-500">
                    <CardContent className="p-4">
                      <div className="flex gap-4">
                        <div className="text-4xl">{show.image}</div>
                        <div className="flex-1">
                          <div className="flex items-start justify-between">
                            <div>
                              <h4 className="font-semibold text-lg">{show.title}</h4>
                              <div className="flex items-center gap-2 mt-1">
                                <Badge variant="secondary">{show.platform}</Badge>
                                <Badge variant="outline">{show.genre}</Badge>
                                <div className="flex items-center gap-1">
                                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                  <span className="text-sm font-medium">{show.rating}</span>
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-2xl font-bold text-pink-600">{show.matchPercentage}%</div>
                              <div className="text-xs text-gray-500">Match</div>
                            </div>
                          </div>
                          <p className="text-gray-600 mt-2 text-sm">{show.description}</p>
                          <div className="bg-pink-50 p-2 rounded-lg mt-2">
                            <p className="text-sm text-pink-800 italic">💡 {show.reason}</p>
                          </div>
                          <div className="flex gap-2 mt-3">
                            <Button size="sm" className="bg-pink-600 hover:bg-pink-700">
                              <Play className="w-4 h-4 mr-1" />
                              Share with Tribe
                            </Button>
                            <Button size="sm" variant="outline">
                              <Heart className="w-4 h-4 mr-1" />
                              Add to Watchlist
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="tribe" className="space-y-4 mt-4">
              <div className="flex items-center gap-2 mb-4">
                <Users className="w-5 h-5 text-blue-500" />
                <h3 className="font-semibold">Family Recommendations</h3>
                <Badge className="bg-blue-100 text-blue-800">Community</Badge>
              </div>
              
              <div className="grid gap-4">
                {mockTribeRecommendations.map((rec) => (
                  <Card key={rec.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex gap-3">
                        <Avatar className="w-10 h-10">
                          <AvatarImage src={rec.user.profileImageUrl} />
                          <AvatarFallback>{rec.user.firstName?.[0] || 'U'}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="font-semibold">{rec.user.firstName}</span>
                            <span className="text-gray-500 text-sm">recommended</span>
                            <Badge className="bg-green-100 text-green-800">{rec.platform}</Badge>
                          </div>
                          
                          <h4 className="font-semibold text-lg text-blue-600">{rec.contentTitle}</h4>
                          
                          <div className="flex items-center gap-1 my-2">
                            {[...Array(5)].map((_, i) => (
                              <Star 
                                key={i} 
                                className={`w-4 h-4 ${
                                  i < rec.rating 
                                    ? 'fill-yellow-400 text-yellow-400' 
                                    : 'text-gray-300'
                                }`} 
                              />
                            ))}
                            <span className="text-sm text-gray-600 ml-1">({rec.rating}/5)</span>
                          </div>
                          
                          <p className="text-gray-700 text-sm mb-3">"{rec.reason}"</p>
                          
                          <div className="flex items-center justify-between">
                            <div className="flex gap-2">
                              <Button size="sm" variant="outline" className="flex items-center gap-1">
                                <ThumbsUp className="w-4 h-4" />
                                {rec.likes}
                              </Button>
                              <Button size="sm" variant="outline" className="flex items-center gap-1">
                                <MessageCircle className="w-4 h-4" />
                                Discuss
                              </Button>
                            </div>
                            <Button size="sm" className="bg-green-600 hover:bg-green-700">
                              <Play className="w-4 h-4 mr-1" />
                              Watch Together
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}