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
    <div className="min-h-screen bg-gradient-to-br from-blue-950 via-indigo-900 to-slate-900">
      <Navigation />

      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          {/* <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20 mb-6">
            <div className="w-2 h-2 bg-cyan-400 rounded-full"></div>
            <span className="text-sm font-semibold text-white/90">Discover Content</span>
          </div> */}
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4">
            Explore Streaming Content
          </h1>
          <p className="text-xl text-slate-300 max-w-2xl mx-auto">
            Find what to watch across paid streaming platforms and discover free content
          </p>
        </div>

        {/* Main Content Tabs */}
        <Tabs value={discoverTab} onValueChange={(value) => setDiscoverTab(value as 'paid' | 'free')} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-12 p-1 bg-slate-800/50 rounded-2xl border border-slate-700">
            <TabsTrigger
              value="paid"
              className="flex items-center gap-3 rounded-xl data-[state=active]:bg-gradient-to-r data-[state=active]:from-cyan-500 data-[state=active]:to-blue-600 data-[state=active]:text-white data-[state=active]:shadow-lg"
            >
              <Tv className="w-5 h-5" />
              <span className="font-semibold">Paid Streaming</span>
            </TabsTrigger>
            <TabsTrigger
              value="free"
              className="flex items-center gap-3 rounded-xl data-[state=active]:bg-gradient-to-r data-[state=active]:from-emerald-500 data-[state=active]:to-green-600 data-[state=active]:text-white data-[state=active]:shadow-lg"
            >
              <Download className="w-5 h-5" />
              <span className="font-semibold">Free with Ads</span>
            </TabsTrigger>
          </TabsList>

          {/* Paid Streaming Content */}
          <TabsContent value="paid" className="space-y-8">
            {/* Search Bar */}
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-cyan-500/30 p-6 shadow-xl">
              <form onSubmit={handleSearch} className="space-y-4">
                <div className="flex gap-4">
                  <div className="flex-1 relative">
                    <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-cyan-400 w-6 h-6" />
                    <Input
                      type="text"
                      placeholder="Search movies, TV shows, documentaries..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-12 pr-4 py-4 text-lg bg-slate-700/50 border-slate-600 text-white placeholder-slate-400 focus:border-cyan-500"
                    />
                  </div>
                  <Button
                    type="submit"
                    size="lg"
                    disabled={searchQuery.length <= 2}
                    className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white border-0 shadow-lg px-8"
                  >
                    <Search className="w-5 h-5 mr-2" />
                    Search
                  </Button>
                </div>
              </form>
            </div>

            {/* Quick Filters */}
            <div className="flex flex-wrap gap-3 mb-8 justify-center">
              <Button
                variant={selectedCategory === "All" ? "default" : "outline"}
                onClick={() => setSelectedCategory("All")}
                className={`rounded-full ${selectedCategory === "All"
                    ? "bg-cyan-500 text-white border-cyan-500"
                    : "border-slate-600 text-slate-300 hover:border-cyan-500 hover:text-cyan-400"
                  }`}
              >
                All Content
              </Button>
              {genres.map((genre) => (
                <Button
                  key={genre}
                  variant={selectedCategory === genre ? "default" : "outline"}
                  onClick={() => setSelectedCategory(genre)}
                  className={`rounded-full ${selectedCategory === genre
                      ? "bg-cyan-500 text-white border-cyan-500"
                      : "border-slate-600 text-slate-300 hover:border-cyan-500 hover:text-cyan-400"
                    }`}
                >
                  {genre}
                </Button>
              ))}
            </div>

            {/* Content Grid */}
            <div className="mb-8">
              {activeTab === 'search' && searchQuery ? (
                <div>
                  <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                    <Search className="w-6 h-6 text-cyan-400" />
                    Search Results for "{searchQuery}"
                  </h2>
                  {isSearching ? (
                    <div className="text-center py-16">
                      <div className="animate-spin w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full mx-auto mb-4" />
                      <p className="text-lg text-slate-300">Searching across all platforms...</p>
                    </div>
                  ) : searchResults.length === 0 ? (
                    <div className="text-center py-16 bg-slate-800/30 rounded-2xl border border-slate-700">
                      <Film className="w-16 h-16 mx-auto mb-4 text-slate-500" />
                      <p className="text-xl text-slate-400 mb-2">No content found</p>
                      <p className="text-slate-500">Try a different search term</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
                      {searchResults.map((content: OTTContent, index: number) => (
                        <div
                          key={index}
                          className="group cursor-pointer bg-slate-800/50 rounded-xl border border-slate-700 overflow-hidden hover:border-cyan-500/50 hover:scale-105 transition-all duration-300 shadow-lg"
                          onClick={() => handleContentClick(content)}
                        >
                          <div className="aspect-[2/3] bg-slate-700 overflow-hidden relative">
                            {content.poster ? (
                              <img
                                src={content.poster}
                                alt={content.title}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none';
                                }}
                              />
                            ) : null}
                            {!content.poster && (
                              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-700 to-slate-600">
                                {content.type === 'movie' ? (
                                  <Film className="w-12 h-12 text-cyan-400" />
                                ) : (
                                  <Tv className="w-12 h-12 text-cyan-400" />
                                )}
                              </div>
                            )}
                            <div className="absolute top-3 right-3">
                              <Badge className={`${content.type === 'movie'
                                  ? 'bg-cyan-500 text-white'
                                  : 'bg-purple-500 text-white'
                                } text-xs`}>
                                {content.type === 'movie' ? 'MOVIE' : 'SERIES'}
                              </Badge>
                            </div>
                          </div>
                          <div className="p-4">
                            <h3 className="font-semibold text-white text-sm truncate mb-1">{content.title}</h3>
                            <p className="text-slate-400 text-xs mb-2">{content.year}</p>
                            {content.rating && (
                              <div className="flex items-center gap-1 mb-3">
                                <Star className="w-3 h-3 text-yellow-500 fill-current" />
                                <span className="text-xs text-slate-300">{content.rating}</span>
                              </div>
                            )}
                            {content.platforms && content.platforms.length > 0 && (
                              <div>
                                <p className="text-xs text-slate-500 mb-1">Available on:</p>
                                <div className="flex flex-wrap gap-1">
                                  {content.platforms.slice(0, 2).map((platform, idx) => (
                                    <span
                                      key={idx}
                                      className="text-xs bg-cyan-500/20 text-cyan-300 px-2 py-1 rounded-full border border-cyan-500/30"
                                    >
                                      {platform}
                                    </span>
                                  ))}
                                  {content.platforms.length > 2 && (
                                    <span className="text-xs text-slate-500">
                                      +{content.platforms.length - 2} more
                                    </span>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div>
                  <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                    <TrendingUp className="w-6 h-6 text-cyan-400" />
                    Trending {selectedCategory === "All" ? "Content" : selectedCategory}
                  </h2>
                  {isLoadingTrending ? (
                    <div className="text-center py-16">
                      <div className="animate-spin w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full mx-auto mb-4" />
                      <p className="text-lg text-slate-300">Loading trending content...</p>
                    </div>
                  ) : trendingContent.length === 0 ? (
                    <div className="text-center py-16 bg-slate-800/30 rounded-2xl border border-slate-700">
                      <TrendingUp className="w-16 h-16 mx-auto mb-4 text-slate-500" />
                      <p className="text-xl text-slate-400 mb-2">No trending content available</p>
                      <p className="text-slate-500">Check back later for updates</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
                      {trendingContent.map((content: OTTContent, index: number) => (
                        <div
                          key={index}
                          className="group cursor-pointer bg-slate-800/50 rounded-xl border border-slate-700 overflow-hidden hover:border-cyan-500/50 hover:scale-105 transition-all duration-300 shadow-lg"
                          onClick={() => handleContentClick(content)}
                        >
                          <div className="aspect-[2/3] bg-slate-700 overflow-hidden relative">
                            {content.poster ? (
                              <img
                                src={content.poster}
                                alt={content.title}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-700 to-slate-600">
                                {content.type === 'movie' ? (
                                  <Film className="w-12 h-12 text-cyan-400" />
                                ) : (
                                  <Tv className="w-12 h-12 text-cyan-400" />
                                )}
                              </div>
                            )}
                            <div className="absolute top-3 right-3">
                              <Badge className={`${content.type === 'movie'
                                  ? 'bg-cyan-500 text-white'
                                  : 'bg-purple-500 text-white'
                                } text-xs`}>
                                {content.type === 'movie' ? 'MOVIE' : 'SERIES'}
                              </Badge>
                            </div>
                          </div>
                          <div className="p-4">
                            <h3 className="font-semibold text-white text-sm truncate mb-1">{content.title}</h3>
                            <p className="text-slate-400 text-xs mb-2">{content.year}</p>
                            {content.rating && (
                              <div className="flex items-center gap-1 mb-3">
                                <Star className="w-3 h-3 text-yellow-500 fill-current" />
                                <span className="text-xs text-slate-300">{content.rating}</span>
                              </div>
                            )}
                            {content.platforms && content.platforms.length > 0 && (
                              <div>
                                <p className="text-xs text-slate-500 mb-1">Available on:</p>
                                <div className="flex flex-wrap gap-1">
                                  {content.platforms.slice(0, 2).map((platform, idx) => (
                                    <span
                                      key={idx}
                                      className="text-xs bg-cyan-500/20 text-cyan-300 px-2 py-1 rounded-full border border-cyan-500/30"
                                    >
                                      {platform}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </TabsContent>

          {/* Free Streaming Content */}
          <TabsContent value="free" className="space-y-8">
            <div className="text-center mb-8 bg-slate-800/50 rounded-2xl border border-emerald-500/30 p-8">
              <h2 className="text-2xl font-bold text-white mb-2">
                Free Streaming Content
              </h2>
              <p className="text-slate-300">
                Watch popular movies and shows for free with ads on authentic platforms
              </p>
            </div>

            {/* Free Content Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {isLoadingFree ? (
                Array.from({ length: 8 }).map((_, index) => (
                  <div key={index} className="animate-pulse bg-slate-800/50 rounded-xl border border-slate-700 overflow-hidden">
                    <div className="aspect-[2/3] bg-slate-700 rounded-t-xl" />
                    <div className="p-4">
                      <div className="h-4 bg-slate-700 rounded mb-2" />
                      <div className="h-3 bg-slate-700 rounded w-2/3 mb-2" />
                      <div className="h-3 bg-slate-700 rounded w-1/2" />
                    </div>
                  </div>
                ))
              ) : (
                freeContent.map((content: any) => (
                  <div key={content.id} className="group bg-slate-800/50 rounded-xl border border-slate-700 overflow-hidden hover:border-emerald-500/50 hover:scale-105 transition-all duration-300 shadow-lg">
                    <div className="relative aspect-[2/3] overflow-hidden">
                      {content.thumbnail ? (
                        <img
                          src={content.thumbnail}
                          alt={content.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center">
                          <Film className="w-12 h-12 text-white" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Button size="sm" className="gap-2 bg-emerald-500 hover:bg-emerald-600 text-white border-0">
                          <Play className="w-4 h-4" />
                          Watch Free
                        </Button>
                      </div>
                      <Badge className="absolute top-3 left-3 bg-emerald-500 text-white border-0">
                        Free with Ads
                      </Badge>
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-white line-clamp-2 mb-2">
                        {content.title}
                      </h3>
                      <div className="flex items-center gap-4 text-sm text-slate-400 mb-2">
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
                        <Badge variant="outline" className="text-xs border-emerald-500/30 text-emerald-400">
                          {content.platform}
                        </Badge>
                        <span className="text-xs text-slate-500">
                          {content.duration || "2h 15m"}
                        </span>
                      </div>
                      {content.watchUrl && (
                        <Button
                          className="w-full mt-3 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border-emerald-500/30"
                          onClick={() => window.open(content.watchUrl, '_blank')}
                          variant="outline"
                        >
                          <Play className="w-4 h-4 mr-2" />
                          Watch on {content.platform}
                        </Button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            {freeContent.length === 0 && !isLoadingFree && (
              <div className="text-center py-12 bg-slate-800/30 rounded-2xl border border-slate-700">
                <Film className="w-16 h-16 text-slate-500 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-slate-400 mb-2">
                  No free content available
                </h3>
                <p className="text-slate-500">
                  Check back later for new free streaming content
                </p>
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Content Details Dialog */}
        <Dialog open={!!selectedContent} onOpenChange={() => setSelectedContent(null)}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-slate-900 border-cyan-500/30">
            {selectedContent && (
              <>
                <DialogHeader>
                  <DialogTitle className="text-2xl font-bold text-white mb-4">
                    {selectedContent.title}
                  </DialogTitle>
                </DialogHeader>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {/* Poster */}
                  <div className="aspect-[2/3] bg-slate-800 rounded-xl overflow-hidden border border-slate-700">
                    {selectedContent.poster ? (
                      <img
                        src={selectedContent.poster}
                        alt={selectedContent.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-800 to-slate-700">
                        {selectedContent.type === 'movie' ? (
                          <Film className="w-16 h-16 text-cyan-400" />
                        ) : (
                          <Tv className="w-16 h-16 text-cyan-400" />
                        )}
                      </div>
                    )}
                  </div>

                  {/* Details */}
                  <div className="md:col-span-2 space-y-6">
                    <div className="flex items-center gap-4">
                      <Badge className="bg-cyan-500 text-white border-0">
                        {selectedContent.type === 'movie' ? 'Movie' : 'TV Series'}
                      </Badge>
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-cyan-400" />
                        <span className="text-sm text-slate-300">{selectedContent.year}</span>
                      </div>
                      {selectedContent.rating && (
                        <div className="flex items-center gap-2">
                          <Star className="w-4 h-4 text-yellow-500 fill-current" />
                          <span className="text-sm font-medium text-slate-300">{selectedContent.rating}/10</span>
                        </div>
                      )}
                    </div>

                    {/* Genres */}
                    <div>
                      <h4 className="font-semibold text-white mb-3">Genres</h4>
                      <div className="flex flex-wrap gap-2">
                        {selectedContent.genre.map((genre) => (
                          <Badge key={genre} variant="outline" className="border-cyan-500/30 text-cyan-400">
                            {genre}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {/* Description */}
                    {selectedContent.description && (
                      <div>
                        <h4 className="font-semibold text-white mb-3">Description</h4>
                        <p className="text-slate-300 leading-relaxed">{selectedContent.description}</p>
                      </div>
                    )}

                    {/* Available Platforms */}
                    <div>
                      <h4 className="font-semibold text-white mb-3">Available On</h4>
                      <div className="flex flex-wrap gap-2">
                        {selectedContent.platforms.map((platform) => (
                          <Badge key={platform} className="bg-cyan-500/20 text-cyan-300 border-cyan-500/30">
                            {platform}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {/* Platform Redirect Buttons */}
                    <div className="space-y-3 pt-4">
                      <h4 className="font-semibold text-white">Watch Now</h4>
                      <div className="flex flex-wrap gap-3">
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
                            className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-600 text-white border-0 shadow-lg"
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