"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  BarChart3, 
  TrendingUp, 
  Eye, 
  Target, 
  Brain,
  Download,
  RefreshCw,
  Calendar,
  Filter,
  ArrowUp,
  ArrowDown,
  Minus
} from "lucide-react";

interface AnalyticsData {
  totalKeywords: number;
  totalBrands: number;
  totalMentions: number;
  avgVisibilityScore: number;
  keywordSources: { source: string; count: number }[];
  brandPerformance: { brand: string; score: number; mentions: number }[];
  sentimentBreakdown: { sentiment: string; count: number }[];
  modelBreakdown: { model: string; count: number }[];
  recentActivity: { type: string; description: string; timestamp: string }[];
}

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState("7d");

  useEffect(() => {
    fetchAnalytics();
  }, [timeRange]);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      // Mock data for now - in production, this would come from your API
      const mockData: AnalyticsData = {
        totalKeywords: 156,
        totalBrands: 8,
        totalMentions: 1247,
        avgVisibilityScore: 73,
        keywordSources: [
          { source: "chatgpt", count: 45 },
          { source: "claude", count: 38 },
          { source: "gemini", count: 32 },
          { source: "perplexity", count: 28 },
          { source: "google_ads", count: 15 },
          { source: "bing", count: 12 },
          { source: "google_trends", count: 8 }
        ],
        brandPerformance: [
          { brand: "PromptRank", score: 89, mentions: 456 },
          { brand: "AI Tools", score: 76, mentions: 234 },
          { brand: "Tech Startup", score: 65, mentions: 189 },
          { brand: "Innovation Co", score: 58, mentions: 156 },
          { brand: "Future Tech", score: 42, mentions: 98 }
        ],
        sentimentBreakdown: [
          { sentiment: "positive", count: 456 },
          { sentiment: "neutral", count: 623 },
          { sentiment: "negative", count: 168 }
        ],
        modelBreakdown: [
          { model: "chatgpt", count: 312 },
          { model: "claude", count: 289 },
          { model: "gemini", count: 267 },
          { model: "perplexity", count: 234 }
        ],
        recentActivity: [
          { type: "keyword", description: "Researched 'AI automation' across all sources", timestamp: "2 hours ago" },
          { type: "brand", description: "Tracked 'PromptRank' mentions in ChatGPT", timestamp: "4 hours ago" },
          { type: "keyword", description: "Analyzed 'machine learning' trends", timestamp: "6 hours ago" },
          { type: "brand", description: "Monitored 'Tech Startup' visibility", timestamp: "1 day ago" },
          { type: "keyword", description: "Researched 'data science' keywords", timestamp: "2 days ago" }
        ]
      };
      
      setAnalytics(mockData);
    } catch (error) {
      console.error("Error fetching analytics:", error);
    } finally {
      setLoading(false);
    }
  };

  const getTrendIcon = (trend: number) => {
    if (trend > 0) return <ArrowUp className="h-4 w-4 text-green-600" />;
    if (trend < 0) return <ArrowDown className="h-4 w-4 text-red-600" />;
    return <Minus className="h-4 w-4 text-gray-600" />;
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case "positive": return "bg-green-100 text-green-800 border-green-200";
      case "negative": return "bg-red-100 text-red-800 border-red-200";
      case "neutral": return "bg-gray-100 text-gray-800 border-gray-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="text-center py-12">
        <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-semibold mb-2">No analytics data</h3>
        <p className="text-muted-foreground">Start researching keywords and tracking brands to see analytics</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Analytics Dashboard</h1>
          <p className="text-muted-foreground">
            Insights and performance metrics for your keyword research and brand tracking
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select 
            value={timeRange} 
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-3 py-2 border rounded-md"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
          <Button variant="outline" size="sm" onClick={fetchAnalytics}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Keywords</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.totalKeywords}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              {getTrendIcon(12)}
              <span className="ml-1">+12% from last week</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tracked Brands</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.totalBrands}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              {getTrendIcon(2)}
              <span className="ml-1">+2 this week</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">AI Mentions</CardTitle>
            <Brain className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.totalMentions.toLocaleString()}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              {getTrendIcon(8)}
              <span className="ml-1">+8% from last week</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Visibility</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.avgVisibilityScore}%</div>
            <div className="flex items-center text-xs text-muted-foreground">
              {getTrendIcon(5)}
              <span className="ml-1">+5% from last week</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analytics */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="keywords">Keywords</TabsTrigger>
          <TabsTrigger value="brands">Brands</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Keyword Sources</CardTitle>
                <CardDescription>Distribution across different data sources</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {analytics.keywordSources.map((source) => (
                    <div key={source.source} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-primary"></div>
                        <span className="capitalize">{source.source.replace("_", " ")}</span>
                      </div>
                      <Badge variant="secondary">{source.count}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Sentiment Analysis</CardTitle>
                <CardDescription>Overall sentiment breakdown</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {analytics.sentimentBreakdown.map((sentiment) => (
                    <div key={sentiment.sentiment} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge className={getSentimentColor(sentiment.sentiment)}>
                          {sentiment.sentiment}
                        </Badge>
                      </div>
                      <span className="font-semibold">{sentiment.count}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="keywords" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Keyword Research Performance</CardTitle>
              <CardDescription>How your keywords are performing across sources</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {analytics.keywordSources.map((source) => (
                  <div key={source.source} className="text-center">
                    <div className="text-2xl font-bold">{source.count}</div>
                    <p className="text-sm text-muted-foreground capitalize">
                      {source.source.replace("_", " ")}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="brands" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Brand Performance</CardTitle>
              <CardDescription>Visibility scores and mention counts for tracked brands</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analytics.brandPerformance.map((brand, index) => (
                  <div key={brand.brand} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-semibold">
                        {index + 1}
                      </div>
                      <div>
                        <h3 className="font-semibold">{brand.brand}</h3>
                        <p className="text-sm text-muted-foreground">{brand.mentions} mentions</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold">{brand.score}%</div>
                      <p className="text-sm text-muted-foreground">Visibility</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activity" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Latest actions and research activities</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {analytics.recentActivity.map((activity, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 border rounded-lg">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                      {activity.type === "keyword" ? (
                        <Target className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm">{activity.description}</p>
                      <p className="text-xs text-muted-foreground">{activity.timestamp}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default AnalyticsPage;
