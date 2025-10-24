"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Search, 
  TrendingUp, 
  Eye, 
  Brain, 
  BarChart3, 
  Target,
  Plus,
  Activity
} from "lucide-react";

interface KeywordData {
  id: string;
  keyword: string;
  source: string;
  type: string;
  searchVolume?: number;
  competition?: string;
  cpc?: number;
  aiMentions?: number;
  aiRelevance?: string;
  trendScore?: number;
  trendDirection?: string;
  createdAt: string;
}

interface BrandData {
  id: string;
  brandName: string;
  websiteUrl?: string;
  totalMentions: number;
  visibilityScore: number;
  positiveMentions: number;
  negativeMentions: number;
  neutralMentions: number;
  lastChecked?: string;
}

export default function DashboardPage() {
  const [keywords, setKeywords] = useState<KeywordData[]>([]);
  const [brands, setBrands] = useState<BrandData[]>([]);
  const [loading, setLoading] = useState(true);
  const [newKeyword, setNewKeyword] = useState("");
  const [newBrand, setNewBrand] = useState("");
  const [newBrandUrl, setNewBrandUrl] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Fetch keywords
      const keywordsResponse = await fetch("/api/app/keywords");
      const keywordsData = await keywordsResponse.json();
      setKeywords(keywordsData.keywords || []);

      // Fetch brands
      const brandsResponse = await fetch("/api/app/brand-tracking");
      const brandsData = await brandsResponse.json();
      setBrands(brandsData.brands || []);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleKeywordResearch = async () => {
    if (!newKeyword.trim()) return;

    try {
      // Use DataForSEO for keyword research
      const response = await fetch("/api/app/dataforseo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "keyword_research",
          keywords: [newKeyword],
          sources: ["chatgpt", "claude", "gemini", "perplexity"],
          location_code: 2840, // US
          language_code: "en"
        }),
      });

      if (response.ok) {
        setNewKeyword("");
        fetchData();
      }
    } catch (error) {
      console.error("Error researching keyword:", error);
    }
  };

  const handleAddBrand = async () => {
    if (!newBrand.trim()) return;

    try {
      const response = await fetch("/api/app/brand-tracking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brandName: newBrand,
          websiteUrl: newBrandUrl || undefined,
        }),
      });

      if (response.ok) {
        setNewBrand("");
        setNewBrandUrl("");
        fetchData();
      }
    } catch (error) {
      console.error("Error adding brand:", error);
    }
  };

  const getCompetitionColor = (competition?: string) => {
    switch (competition) {
      case "low": return "bg-green-100 text-green-800";
      case "medium": return "bg-yellow-100 text-yellow-800";
      case "high": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getRelevanceColor = (relevance?: string) => {
    switch (relevance) {
      case "high": return "bg-green-100 text-green-800";
      case "medium": return "bg-yellow-100 text-yellow-800";
      case "low": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">PromptRank Dashboard</h1>
        <p className="text-muted-foreground">
          Track keywords across AI tools and monitor your brand visibility with DataForSEO
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Keywords</CardTitle>
            <Search className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{keywords.length}</div>
            <p className="text-xs text-muted-foreground">
              Across all sources
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Brands Tracked</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{brands.length}</div>
            <p className="text-xs text-muted-foreground">
              Active monitoring
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">AI Mentions</CardTitle>
            <Brain className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {brands.reduce((sum, brand) => sum + brand.totalMentions, 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              Total mentions
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Visibility</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {brands.length > 0 
                ? Math.round(brands.reduce((sum, brand) => sum + brand.visibilityScore, 0) / brands.length)
                : 0
              }%
            </div>
            <p className="text-xs text-muted-foreground">
              Average score
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="keywords">Keyword Research</TabsTrigger>
          <TabsTrigger value="brands">Brand Tracking</TabsTrigger>
          <TabsTrigger value="dataforseo">DataForSEO</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Search className="h-5 w-5" />
                  Quick Keyword Research
                </CardTitle>
                <CardDescription>
                  Start researching keywords across AI tools and search engines
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex gap-2">
                  <Input
                    placeholder="Enter keyword to research..."
                    value={newKeyword}
                    onChange={(e) => setNewKeyword(e.target.value)}
                  />
                  <Button onClick={handleKeywordResearch}>
                    <Search className="h-4 w-4 mr-2" />
                    Research
                  </Button>
                </div>
                <div className="mt-4 text-sm text-muted-foreground">
                  Research keywords across ChatGPT, Claude, Gemini, Perplexity, Google Ads, Bing, and Google Trends
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Quick Brand Tracking
                </CardTitle>
                <CardDescription>
                  Start monitoring your brand across AI models
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <Input
                    placeholder="Brand name..."
                    value={newBrand}
                    onChange={(e) => setNewBrand(e.target.value)}
                  />
                  <Input
                    placeholder="Website URL (optional)..."
                    value={newBrandUrl}
                    onChange={(e) => setNewBrandUrl(e.target.value)}
                  />
                  <Button onClick={handleAddBrand} className="w-full">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Brand
                  </Button>
                </div>
                <div className="mt-4 text-sm text-muted-foreground">
                  Monitor brand mentions and sentiment across all AI models
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Your latest research and tracking activities</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 border rounded-lg">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                    <Search className="h-4 w-4 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Researched "AI automation" keywords</p>
                    <p className="text-xs text-muted-foreground">2 hours ago</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 border rounded-lg">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                    <Target className="h-4 w-4 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Tracked "PromptRank" brand mentions</p>
                    <p className="text-xs text-muted-foreground">4 hours ago</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 border rounded-lg">
                  <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
                    <BarChart3 className="h-4 w-4 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Generated analytics report</p>
                    <p className="text-xs text-muted-foreground">1 day ago</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Keyword Research Tab */}
        <TabsContent value="keywords" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Research Keywords</CardTitle>
              <CardDescription>
                Find keywords across AI tools like ChatGPT, Claude, Gemini, and Perplexity using DataForSEO
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Input
                  placeholder="Enter keyword to research..."
                  value={newKeyword}
                  onChange={(e) => setNewKeyword(e.target.value)}
                />
                <Button onClick={handleKeywordResearch}>
                  <Search className="h-4 w-4 mr-2" />
                  Research
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4">
            {keywords.map((keyword) => (
              <Card key={keyword.id}>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold">{keyword.keyword}</h3>
                      <p className="text-sm text-muted-foreground">
                        Source: {keyword.source} • Type: {keyword.type}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      {keyword.competition && (
                        <Badge className={getCompetitionColor(keyword.competition)}>
                          {keyword.competition}
                        </Badge>
                      )}
                      {keyword.aiRelevance && (
                        <Badge className={getRelevanceColor(keyword.aiRelevance)}>
                          {keyword.aiRelevance}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    {keyword.searchVolume && (
                      <div>
                        <span className="text-muted-foreground">Volume:</span>
                        <span className="ml-1 font-medium">{keyword.searchVolume.toLocaleString()}</span>
                      </div>
                    )}
                    {keyword.cpc && (
                      <div>
                        <span className="text-muted-foreground">CPC:</span>
                        <span className="ml-1 font-medium">${(keyword.cpc / 100).toFixed(2)}</span>
                      </div>
                    )}
                    {keyword.aiMentions && (
                      <div>
                        <span className="text-muted-foreground">AI Mentions:</span>
                        <span className="ml-1 font-medium">{keyword.aiMentions}</span>
                      </div>
                    )}
                    {keyword.trendScore && (
                      <div>
                        <span className="text-muted-foreground">Trend:</span>
                        <span className="ml-1 font-medium">{keyword.trendScore}</span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Brand Tracking Tab */}
        <TabsContent value="brands" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Track Brand Visibility</CardTitle>
              <CardDescription>
                Monitor how AI models mention your brand across different prompts using DataForSEO
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="Brand name..."
                    value={newBrand}
                    onChange={(e) => setNewBrand(e.target.value)}
                  />
                  <Input
                    placeholder="Website URL (optional)..."
                    value={newBrandUrl}
                    onChange={(e) => setNewBrandUrl(e.target.value)}
                  />
                  <Button onClick={handleAddBrand}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Brand
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4">
            {brands.map((brand) => (
              <Card key={brand.id}>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold">{brand.brandName}</h3>
                      {brand.websiteUrl && (
                        <p className="text-sm text-muted-foreground">{brand.websiteUrl}</p>
                      )}
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold">{brand.visibilityScore}%</div>
                      <p className="text-sm text-muted-foreground">Visibility Score</p>
                    </div>
                  </div>
                  
                  <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Total Mentions:</span>
                      <span className="ml-1 font-medium">{brand.totalMentions}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Positive:</span>
                      <span className="ml-1 font-medium text-green-600">{brand.positiveMentions}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Negative:</span>
                      <span className="ml-1 font-medium text-red-600">{brand.negativeMentions}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Neutral:</span>
                      <span className="ml-1 font-medium text-gray-600">{brand.neutralMentions}</span>
                    </div>
                  </div>

                  {brand.lastChecked && (
                    <div className="mt-2 text-xs text-muted-foreground">
                      Last checked: {new Date(brand.lastChecked).toLocaleString()}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* DataForSEO Tab */}
        <TabsContent value="dataforseo" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>AI Tool Research</CardTitle>
                <CardDescription>
                  Research keywords across ChatGPT, Claude, Gemini, and Perplexity
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Enter keyword..."
                      value={newKeyword}
                      onChange={(e) => setNewKeyword(e.target.value)}
                    />
                    <Button onClick={handleKeywordResearch}>
                      <Search className="h-4 w-4 mr-2" />
                      Research AI
                    </Button>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Powered by DataForSEO API for real-time AI tool data
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Search Engine Data</CardTitle>
                <CardDescription>
                  Get keyword data from Google Ads, Bing, and Google Trends
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Enter keyword..."
                      value={newKeyword}
                      onChange={(e) => setNewKeyword(e.target.value)}
                    />
                    <Button onClick={handleKeywordResearch}>
                      <TrendingUp className="h-4 w-4 mr-2" />
                      Research SEO
                    </Button>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Real search volume, competition, and CPC data
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>DataForSEO Integration Status</CardTitle>
              <CardDescription>
                Monitor your DataForSEO API usage and performance
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">Active</div>
                  <p className="text-sm text-muted-foreground">API Status</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">1,247</div>
                  <p className="text-sm text-muted-foreground">Requests Today</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">99.2%</div>
                  <p className="text-sm text-muted-foreground">Success Rate</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Keyword Sources</CardTitle>
                <CardDescription>Distribution across different sources</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {["chatgpt", "claude", "gemini", "perplexity", "google_ads", "bing", "google_trends"].map((source) => {
                    const count = keywords.filter(k => k.source === source).length;
                    return (
                      <div key={source} className="flex justify-between items-center">
                        <span className="capitalize">{source.replace("_", " ")}</span>
                        <Badge variant="secondary">{count}</Badge>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Brand Performance</CardTitle>
                <CardDescription>Visibility scores and sentiment</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {brands.map((brand) => (
                    <div key={brand.id} className="flex justify-between items-center">
                      <span>{brand.brandName}</span>
                      <div className="flex gap-2">
                        <Badge variant="outline">{brand.visibilityScore}%</Badge>
                        <Badge className="bg-green-100 text-green-800">
                          {brand.positiveMentions} positive
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
