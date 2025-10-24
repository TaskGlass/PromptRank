"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  TrendingUp, 
  Eye, 
  Brain, 
  BarChart3, 
  Target,
  Plus,
  Activity,
  PenTool,
  FileText
} from "lucide-react";
import Link from "next/link";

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
        <Card className="flex flex-col h-full">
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

        <Card className="flex flex-col h-full">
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

        <Card className="flex flex-col h-full">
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

        <Card className="flex flex-col h-full">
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

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        <Card className="flex flex-col h-full">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              Quick Keyword Research
            </CardTitle>
            <CardDescription>
              Start researching keywords across AI tools and search engines
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col h-full">
            <div className="flex-1 space-y-2">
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
              <div className="text-sm text-muted-foreground">
                Research keywords with ChatGPT for AI insights and Bing Ads for advertising data
              </div>
            </div>
            <div className="mt-auto pt-4">
              <Link href="/app/keywords">
                <Button variant="outline" className="w-full">
                  <Search className="h-4 w-4 mr-2" />
                  Go to Keyword Research
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card className="flex flex-col h-full">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Quick Brand Tracking
            </CardTitle>
            <CardDescription>
              Start monitoring your brand across AI models
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col h-full">
            <div className="flex-1 space-y-2">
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
              <div className="text-sm text-muted-foreground">
                Monitor brand mentions and sentiment across all AI models
              </div>
            </div>
            <div className="mt-auto pt-4">
              <Link href="/app/brands">
                <Button variant="outline" className="w-full">
                  <Target className="h-4 w-4 mr-2" />
                  Go to Brand Tracking
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card className="flex flex-col h-full">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PenTool className="h-5 w-5" />
              Content Creation
            </CardTitle>
            <CardDescription>
              Create content based on your research and brand tracking
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col h-full">
            <div className="flex-1 space-y-2">
              <div className="text-sm text-muted-foreground">
                Generate content using your keyword research and brand tracking data
              </div>
              <Link href="/app/content">
                <Button className="w-full">
                  <PenTool className="h-4 w-4 mr-2" />
                  Create Content
                </Button>
              </Link>
            </div>
            <div className="mt-auto pt-4">
              <Link href="/app/content">
                <Button variant="outline" className="w-full">
                  <FileText className="h-4 w-4 mr-2" />
                  Go to Content Creation
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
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
    </div>
  );
}
