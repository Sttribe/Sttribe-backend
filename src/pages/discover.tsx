import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Badge } from "../components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Navigation } from "../components/navigation";
import { Footer } from "../components/footer";
import { useAuth } from "../hooks/useAuth";
import { Search, Play, Star, Users, TrendingUp, Filter, Tv, Film, X, Calendar, Clock, Eye, Download } from "lucide-react";
import { apiRequest } from "../lib/queryClient";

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

export default function Discover() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedContent, setSelectedContent] = useState<OTTContent | null>(null);
  const [activeTab, setActiveTab] = useState<'trending' | 'search'>('trending');
  const [discoverTab, setDiscoverTab] = useState<'paid' | 'free'>('paid');

  // Content search results
  const { data: searchResults = [], isLoading: isSearching } = useQuery({
    queryKey: ["/api/content/search", searchQuery],
    queryFn: async () => {
      const response = await apiRequest("GET", `/api/content/search?query=${encodeURIComponent(searchQuery)}`);
      return response.json();
    },
    enabled: searchQuery.length > 2,
  });

  // Free streaming content from authentic platforms
  const { data: freeContent = [], isLoading: isLoadingFree } = useQuery({
    queryKey: ["/api/free-streams"],
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/free-streams");
      return response.json();
    },
  });

  // Category-based content filtering
  const { data: trendingContent = [], isLoading: isLoadingTrending } = useQuery({
    queryKey: ["/api/content/category", selectedCategory],
    queryFn: async () => {
      const response = await apiRequest("GET", `/api/content/category/${encodeURIComponent(selectedCategory)}`);
      return response.json();
    },
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.length > 2) {
      setActiveTab('search');
    }
  };

  const handleContentClick = (content: OTTContent) => {
    setSelectedContent(content);
  };

  const genres = ["Action", "Comedy", "Drama", "Thriller", "Romance", "Sci-Fi", "Horror", "Documentary"];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Discover Content
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Find what to watch across paid streaming platforms and discover free content
          </p>
        </div>

        {/* Main Content Tabs */}
        <Tabs value={discoverTab} onValueChange={(value) => setDiscoverTab(value as 'paid' | 'free')} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-8">
            <TabsTrigger value="paid" className="flex items-center gap-2">
              <Tv className="w-4 h-4" />
              Paid Streaming
            </TabsTrigger>
            <TabsTrigger value="free" className="flex items-center gap-2">
              <Download className="w-4 h-4" />
              Free with Ads
            </TabsTrigger>
          </TabsList>

          {/* Paid Streaming Content */}
          <TabsContent value="paid" className="space-y-8">
            {/* Search Bar */}
            <Card className="mb-8">
              <CardContent className="p-6">
                <form onSubmit={handleSearch} className="space-y-4">
                  <div className="flex gap-4">
                    <div className="flex-1 relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <Input
                        type="text"
                        placeholder="Search movies, TV shows, documentaries..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 pr-4 py-3 text-lg"
                      />
                    </div>
                    <Button type="submit" size="lg" disabled={searchQuery.length <= 2}>
                      <Search className="w-5 h-5" />
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            {/* Quick Filters */}
            <div className="flex flex-wrap gap-3 mb-8 justify-center">
              <Button
                variant={selectedCategory === "All" ? "default" : "outline"}
                onClick={() => setSelectedCategory("All")}
                className="rounded-full"
              >
                All
              </Button>
              {genres.map((genre) => (
                <Button
                  key={genre}
                  variant={selectedCategory === genre ? "default" : "outline"}
                  onClick={() => setSelectedCategory(genre)}
                  className="rounded-full"
                >
                  {genre}
                </Button>
              ))}
            </div>

            {/* Content Grid */}
            <div className="mb-8">
              {activeTab === 'search' && searchQuery ? (
                <div>
                  <h2 className="text-2xl font-bold mb-6">Search Results for "{searchQuery}"</h2>
                  {isSearching ? (
                    <div className="text-center py-16">
                      <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" />
                      <p className="text-lg">Searching across all platforms...</p>
                    </div>
                  ) : searchResults.length === 0 ? (
                    <div className="text-center py-16">
                      <Film className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                      <p className="text-xl text-gray-500 mb-2">No content found</p>
                      <p className="text-gray-400">Try a different search term</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
                      {searchResults.map((content: OTTContent, index: number) => (
                        <Card 
                          key={index} 
                          className="group cursor-pointer hover:scale-105 transition-all duration-300 overflow-hidden"
                          onClick={() => handleContentClick(content)}
                        >
                          <div className="aspect-[2/3] bg-gray-200 overflow-hidden">
                            {content.poster ? (
                              <img 
                                src={content.poster} 
                                alt={content.title}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none';
                                  e.currentTarget.nextElementSibling?.setAttribute('style', 'display: flex');
                                }}
                              />
                            ) : null}
                            <div className="w-full h-full flex items-center justify-center" style={{display: content.poster ? 'none' : 'flex'}}>
                              {content.type === 'movie' ? (
                                <Film className="w-12 h-12 text-gray-400" />
                              ) : (
                                <Tv className="w-12 h-12 text-gray-400" />
                              )}
                            </div>
                          </div>
                          <CardContent className="p-3">
                            <h3 className="font-semibold text-sm truncate">{content.title}</h3>
                            <p className="text-xs text-gray-500">{content.year}</p>
                            {content.rating && (
                              <div className="flex items-center gap-1 mt-1">
                                <Star className="w-3 h-3 text-yellow-500 fill-current" />
                                <span className="text-xs">{content.rating}</span>
                              </div>
                            )}
                            {content.platforms && content.platforms.length > 0 && (
                              <div className="mt-2">
                                <p className="text-xs text-gray-400 mb-1">Available on:</p>
                                <div className="flex flex-wrap gap-1">
                                  {content.platforms.slice(0, 2).map((platform, idx) => (
                                    <span 
                                      key={idx} 
                                      className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full"
                                    >
                                      {platform}
                                    </span>
                                  ))}
                                  {content.platforms.length > 2 && (
                                    <span className="text-xs text-gray-500">
                                      +{content.platforms.length - 2} more
                                    </span>
                                  )}
                                </div>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div>
                  <h2 className="text-2xl font-bold mb-6">Trending {selectedCategory === "All" ? "Content" : selectedCategory}</h2>
                  {isLoadingTrending ? (
                    <div className="text-center py-16">
                      <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" />
                      <p className="text-lg">Loading trending content...</p>
                    </div>
                  ) : trendingContent.length === 0 ? (
                    <div className="text-center py-16">
                      <TrendingUp className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                      <p className="text-xl text-gray-500 mb-2">No trending content available</p>
                      <p className="text-gray-400">Check back later for updates</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
                      {trendingContent.map((content: OTTContent, index: number) => (
                        <Card 
                          key={index} 
                          className="group cursor-pointer hover:scale-105 transition-all duration-300 overflow-hidden"
                          onClick={() => handleContentClick(content)}
                        >
                          <div className="aspect-[2/3] bg-gray-200 overflow-hidden">
                            {content.poster ? (
                              <img 
                                src={content.poster} 
                                alt={content.title}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none';
                                  e.currentTarget.nextElementSibling?.setAttribute('style', 'display: flex');
                                }}
                              />
                            ) : null}
                            <div className="w-full h-full flex items-center justify-center" style={{display: content.poster ? 'none' : 'flex'}}>
                              {content.type === 'movie' ? (
                                <Film className="w-12 h-12 text-gray-400" />
                              ) : (
                                <Tv className="w-12 h-12 text-gray-400" />
                              )}
                            </div>
                          </div>
                          <CardContent className="p-3">
                            <h3 className="font-semibold text-sm truncate">{content.title}</h3>
                            <p className="text-xs text-gray-500">{content.year}</p>
                            {content.rating && (
                              <div className="flex items-center gap-1 mt-1">
                                <Star className="w-3 h-3 text-yellow-500 fill-current" />
                                <span className="text-xs">{content.rating}</span>
                              </div>
                            )}
                            {content.platforms && content.platforms.length > 0 && (
                              <div className="mt-2">
                                <p className="text-xs text-gray-400 mb-1">Available on:</p>
                                <div className="flex flex-wrap gap-1">
                                  {content.platforms.slice(0, 2).map((platform, idx) => (
                                    <span 
                                      key={idx} 
                                      className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full"
                                    >
                                      {platform}
                                    </span>
                                  ))}
                                  {content.platforms.length > 2 && (
                                    <span className="text-xs text-gray-500">
                                      +{content.platforms.length - 2} more
                                    </span>
                                  )}
                                </div>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </TabsContent>

          {/* Free Streaming Content */}
          <TabsContent value="free" className="space-y-8">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Free Streaming Content
              </h2>
              <p className="text-gray-600">
                Watch popular movies and shows for free with ads on authentic platforms
              </p>
            </div>

            {/* Free Content Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {isLoadingFree ? (
                // Loading skeletons
                Array.from({ length: 8 }).map((_, index) => (
                  <Card key={index} className="animate-pulse">
                    <div className="aspect-[2/3] bg-gray-200 rounded-t-lg" />
                    <CardContent className="p-4">
                      <div className="h-4 bg-gray-200 rounded mb-2" />
                      <div className="h-3 bg-gray-200 rounded w-2/3 mb-2" />
                      <div className="h-3 bg-gray-200 rounded w-1/2" />
                    </CardContent>
                  </Card>
                ))
              ) : (
                freeContent.map((content: any) => (
                  <Card key={content.id} className="group hover:shadow-lg transition-shadow cursor-pointer">
                    <div className="relative aspect-[2/3] overflow-hidden rounded-t-lg">
                      {content.thumbnail ? (
                        <img
                          src={content.thumbnail}
                          alt={content.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = `https://via.placeholder.com/300x450/6366f1/white?text=${encodeURIComponent(content.title.slice(0, 20))}`;
                          }}
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                          <Film className="w-12 h-12 text-white" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Button size="sm" variant="secondary" className="gap-2">
                          <Play className="w-4 h-4" />
                          Watch Free
                        </Button>
                      </div>
                      <Badge className="absolute top-2 left-2 bg-green-600">
                        Free with Ads
                      </Badge>
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-semibold text-gray-900 line-clamp-2 mb-2">
                        {content.title}
                      </h3>
                      <div className="flex items-center gap-4 text-sm text-gray-600 mb-2">
                        <div className="flex items-center gap-1">
                          <Eye className="w-3 h-3" />
                          {content.views || "1.2M"}
                        </div>
                        <div className="flex items-center gap-1">
                          <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                          {content.rating || "4.2"}
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <Badge variant="outline" className="text-xs">
                          {content.platform}
                        </Badge>
                        <span className="text-xs text-gray-500">
                          {content.duration || "2h 15m"}
                        </span>
                      </div>
                      {content.watchUrl && (
                        <Button
                          className="w-full mt-3"
                          onClick={() => window.open(content.watchUrl, '_blank')}
                          variant="outline"
                        >
                          <Play className="w-4 h-4 mr-2" />
                          Watch on {content.platform}
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                ))
              )}
            </div>

            {freeContent.length === 0 && !isLoadingFree && (
              <div className="text-center py-12">
                <Film className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No free content available
                </h3>
                <p className="text-gray-600">
                  Check back later for new free streaming content
                </p>
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Content Details Dialog */}
        <Dialog open={!!selectedContent} onOpenChange={() => setSelectedContent(null)}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            {selectedContent && (
              <>
                <DialogHeader>
                  <DialogTitle className="text-2xl font-bold mb-4">
                    {selectedContent.title}
                  </DialogTitle>
                </DialogHeader>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Poster */}
                  <div className="aspect-[2/3] bg-gray-200 rounded-lg overflow-hidden">
                    {selectedContent.poster ? (
                      <img 
                        src={selectedContent.poster} 
                        alt={selectedContent.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        {selectedContent.type === 'movie' ? (
                          <Film className="w-16 h-16 text-gray-400" />
                        ) : (
                          <Tv className="w-16 h-16 text-gray-400" />
                        )}
                      </div>
                    )}
                  </div>
                  
                  {/* Details */}
                  <div className="md:col-span-2 space-y-4">
                    <div className="flex items-center gap-4">
                      <Badge variant="secondary" className="text-sm">
                        {selectedContent.type === 'movie' ? 'Movie' : 'TV Series'}
                      </Badge>
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4 text-gray-500" />
                        <span className="text-sm text-gray-600">{selectedContent.year}</span>
                      </div>
                      {selectedContent.rating && (
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 text-yellow-500 fill-current" />
                          <span className="text-sm font-medium">{selectedContent.rating}/10</span>
                        </div>
                      )}
                    </div>

                    {/* Genres */}
                    <div>
                      <h4 className="font-semibold mb-2">Genres</h4>
                      <div className="flex flex-wrap gap-2">
                        {selectedContent.genre.map((genre) => (
                          <Badge key={genre} variant="outline">{genre}</Badge>
                        ))}
                      </div>
                    </div>

                    {/* Description */}
                    {selectedContent.description && (
                      <div>
                        <h4 className="font-semibold mb-2">Description</h4>
                        <p className="text-gray-700 leading-relaxed">{selectedContent.description}</p>
                      </div>
                    )}

                    {/* Available Platforms */}
                    <div>
                      <h4 className="font-semibold mb-2">Available On</h4>
                      <div className="flex flex-wrap gap-2">
                        {selectedContent.platforms.map((platform) => (
                          <Badge key={platform} className="bg-green-100 text-green-800 hover:bg-green-200">
                            {platform}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {/* Platform Redirect Buttons */}
                    <div className="space-y-3 pt-4">
                      <h4 className="font-semibold">Watch Now</h4>
                      <div className="flex flex-wrap gap-2">
                        {selectedContent.platforms.map((platform) => (
                          <Button
                            key={platform}
                            onClick={() => {
                              const platformUrls: { [key: string]: string } = {
                                'Netflix': 'https://www.netflix.com',
                                'Amazon Prime': 'https://www.primevideo.com',
                                'Disney+ Hotstar': 'https://www.hotstar.com',
                                'Zee5': 'https://www.zee5.com',
                                'SonyLIV': 'https://www.sonyliv.com',
                                'Voot': 'https://www.voot.com',
                                'MX Player': 'https://www.mxplayer.in'
                              };
                              const url = platformUrls[platform] || '#';
                              window.open(url, '_blank');
                            }}
                            className="flex items-center gap-2"
                            variant="outline"
                          >
                            <Play className="w-4 h-4" />
                            {platform}
                          </Button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
      
      <Footer />
    </div>
  );
}