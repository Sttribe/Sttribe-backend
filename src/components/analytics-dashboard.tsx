import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Progress } from "./ui/progress";
import { 
  BarChart3, 
  PieChart, 
  TrendingUp, 
  Users, 
 
  Calendar,
  Activity,
  Award,
  Target,
  Clock
} from "lucide-react";

interface AnalyticsDashboardProps {
  tribeId: string;
  isAdmin: boolean;
}

export function AnalyticsDashboard({ tribeId, isAdmin }: AnalyticsDashboardProps) {
  const [timeRange, setTimeRange] = useState("30d");

  const { data: tribeAnalytics } = useQuery({
    queryKey: ["/api/tribes", tribeId, "analytics", timeRange],
  });

  const { data: memberActivity } = useQuery({
    queryKey: ["/api/tribes", tribeId, "member-activity", timeRange],
  });

  const { data: paymentInsights } = useQuery({
    queryKey: ["/api/tribes", tribeId, "payment-insights", timeRange],
  });

  if (!isAdmin) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <Award className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-600">Admin Access Required</h3>
          <p className="text-gray-500">Only tribe admins can view detailed analytics.</p>
        </CardContent>
      </Card>
    );
  }

  // Mock analytics data
  const mockAnalytics = {
    totalSavings: 156.75,
    averageEngagement: 87,
    activeMembers: 4,
    totalMembers: 5,
    monthlySpend: 89.97,
    topPlatforms: [
      { name: "Netflix", usage: 95, cost: 15.99 },
      { name: "Disney+", usage: 78, cost: 7.99 },
      { name: "Hulu", usage: 45, cost: 5.99 }
    ],
    memberStats: [
      { name: "Sarah", engagement: 95, paymentScore: 100, messagesCount: 23 },
      { name: "Mike", engagement: 82, paymentScore: 100, messagesCount: 15 },
      { name: "Emma", engagement: 74, paymentScore: 90, messagesCount: 8 },
      { name: "John", engagement: 45, paymentScore: 85, messagesCount: 3 }
    ],
    paymentTrends: {
      onTimePayments: 92,
      averagePaymentTime: 2.3,
      totalTransactions: 28,
      failedPayments: 2
    },
    contentActivity: {
      totalRecommendations: 12,
      averageRating: 4.3,
      mostDiscussedShows: ["The Office", "Stranger Things", "Breaking Bad"]
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-600" />
            Tribe Analytics Dashboard
            <Badge className="bg-blue-100 text-blue-800 ml-auto">Admin View</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="members">Members</TabsTrigger>
              <TabsTrigger value="payments">Payments</TabsTrigger>
              <TabsTrigger value="content">Content</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6 mt-6">
              {/* Key Metrics */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-4 text-center">
                    <span className="text-3xl text-green-600 mx-auto mb-2 block w-fit">₹</span>
                    <div className="text-2xl font-bold text-green-600">
                      ₹{mockAnalytics.totalSavings}
                    </div>
                    <div className="text-sm text-gray-600">Total Savings</div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4 text-center">
                    <Users className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-blue-600">
                      {mockAnalytics.activeMembers}/{mockAnalytics.totalMembers}
                    </div>
                    <div className="text-sm text-gray-600">Active Members</div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4 text-center">
                    <Activity className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-purple-600">
                      {mockAnalytics.averageEngagement}%
                    </div>
                    <div className="text-sm text-gray-600">Engagement</div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4 text-center">
                    <TrendingUp className="w-8 h-8 text-orange-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-orange-600">
                      ${mockAnalytics.monthlySpend}
                    </div>
                    <div className="text-sm text-gray-600">Monthly Spend</div>
                  </CardContent>
                </Card>
              </div>

              {/* Platform Usage */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PieChart className="w-5 h-5" />
                    Platform Usage & Costs
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {mockAnalytics.topPlatforms.map((platform, index) => (
                    <div key={platform.name} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{platform.name}</span>
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary">${platform.cost}/mo</Badge>
                          <span className="text-sm text-gray-600">{platform.usage}% usage</span>
                        </div>
                      </div>
                      <Progress value={platform.usage} className="h-2" />
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="members" className="space-y-6 mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    Member Performance
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {mockAnalytics.memberStats.map((member, index) => (
                    <div key={member.name} className="p-4 border rounded-lg">
                      <div className="flex items-center gap-3 mb-4">
                        <Avatar>
                          <AvatarFallback>{member.name[0]}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <h4 className="font-semibold">{member.name}</h4>
                          <p className="text-sm text-gray-600">{member.messagesCount} messages this month</p>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-medium">Overall Score</div>
                          <div className="text-lg font-bold text-green-600">
                            {Math.round((member.engagement + member.paymentScore) / 2)}%
                          </div>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <div className="flex justify-between text-sm mb-1">
                            <span>Engagement</span>
                            <span>{member.engagement}%</span>
                          </div>
                          <Progress value={member.engagement} className="h-2" />
                        </div>
                        <div>
                          <div className="flex justify-between text-sm mb-1">
                            <span>Payment Score</span>
                            <span>{member.paymentScore}%</span>
                          </div>
                          <Progress value={member.paymentScore} className="h-2" />
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="payments" className="space-y-6 mt-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-4 text-center">
                    <Target className="w-8 h-8 text-green-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-green-600">
                      {mockAnalytics.paymentTrends.onTimePayments}%
                    </div>
                    <div className="text-sm text-gray-600">On-Time Payments</div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4 text-center">
                    <Clock className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-blue-600">
                      {mockAnalytics.paymentTrends.averagePaymentTime}d
                    </div>
                    <div className="text-sm text-gray-600">Avg Payment Time</div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4 text-center">
                    <Activity className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-purple-600">
                      {mockAnalytics.paymentTrends.totalTransactions}
                    </div>
                    <div className="text-sm text-gray-600">Total Transactions</div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4 text-center">
                    <TrendingUp className="w-8 h-8 text-red-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-red-600">
                      {mockAnalytics.paymentTrends.failedPayments}
                    </div>
                    <div className="text-sm text-gray-600">Failed Payments</div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Payment Health Score</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-semibold">Overall Payment Health</span>
                      <Badge className="bg-green-100 text-green-800 text-lg px-3 py-1">
                        Excellent
                      </Badge>
                    </div>
                    <Progress value={mockAnalytics.paymentTrends.onTimePayments} className="h-4" />
                    <p className="text-sm text-gray-600">
                      Your tribe has an excellent payment record with {mockAnalytics.paymentTrends.onTimePayments}% on-time payments.
                      Keep up the great work!
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="content" className="space-y-6 mt-6">
              <div className="grid grid-cols-3 gap-4">
                <Card>
                  <CardContent className="p-4 text-center">
                    <Calendar className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-blue-600">
                      {mockAnalytics.contentActivity.totalRecommendations}
                    </div>
                    <div className="text-sm text-gray-600">Recommendations</div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4 text-center">
                    <Award className="w-8 h-8 text-yellow-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-yellow-600">
                      {mockAnalytics.contentActivity.averageRating}
                    </div>
                    <div className="text-sm text-gray-600">Avg Rating</div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4 text-center">
                    <TrendingUp className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-purple-600">
                      {mockAnalytics.contentActivity.mostDiscussedShows.length}
                    </div>
                    <div className="text-sm text-gray-600">Hot Topics</div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Most Discussed Shows</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {mockAnalytics.contentActivity.mostDiscussedShows.map((show, index) => (
                      <div key={show} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                          <span className="text-blue-600 font-bold">#{index + 1}</span>
                        </div>
                        <span className="font-medium flex-1">{show}</span>
                        <Badge variant="secondary">
                          {Math.floor(Math.random() * 15) + 5} discussions
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}