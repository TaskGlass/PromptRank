"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Search, 
  Brain, 
  TrendingUp, 
  BarChart3, 
  Download,
  Plus,
  Filter,
  RefreshCw,
  Eye,
  Target,
  Zap
} from "lucide-react";

interface KeywordResult {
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

export default function KeywordsPage() {
  const [keywords, setKeywords] = useState<KeywordResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [newKeyword, setNewKeyword] = useState("");
  const [selectedSources, setSelectedSources] = useState({
    chatgpt: true,
    claude: true,
    gemini: true,
    perplexity: true,
    google_ads: true,
    bing: true,
    google_trends: true
  });
  const [researchType, setResearchType] = useState<"ai_tools" | "search_engines" | "all">("all");

  useEffect(() => {
    fetchKeywords();
  }, []);

  const fetchKeywords = async () => {
    try {
      const response = await fetch("/api/app/keywords");
      const data = await response.json();
      setKeywords(data.keywords || []);
    } catch (error) {
      console.error("Error fetching keywords:", error);
    }
  };

  const handleKeywordResearch = async () => {
    if (!newKeyword.trim()) return;

    setLoading(true);
    try {
      const sources = Object.entries(selectedSources)
        .filter(([_, selected]) => selected)
        .map(([source, _]) => source);

      const response = await fetch("/api/app/dataforseo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: researchType === "ai_tools" ? "keyword_research" : 
                  researchType === "search_engines" ? "search_engine_keywords" : "keyword_research",
          keywords: [newKeyword],
          sources: sources,
          location_code: 2840,
          language_code: "en"
        }),
      });

      if (response.ok) {
        setNewKeyword("");
        fetchKeywords();
      }
    } catch (error) {
      console.error("Error researching keyword:", error);
    } finally {
      setLoading(false);
    }
  };

  const getCompetitionColor = (competition?: string) => {
    switch (competition) {
      case "low": return "bg-green-100 text-green-800 border-green-200";
      case "medium": return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "high": return "bg-red-100 text-red-800 border-red-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getRelevanceColor = (relevance?: string) => {
    switch (relevance) {
      case "high": return "bg-green-100 text-green-800 border-green-200";
      case "medium": return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "low": return "bg-red-100 text-red-800 border-red-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getSourceIcon = (source: string) => {
    switch (source) {
      case "chatgpt": return <Brain className="h-4 w-4" />;
      case "claude": return <Brain className="h-4 w-4" />;
      case "gemini": return <Brain className="h-4 w-4" />;
      case "perplexity": return <Brain className="h-4 w-4" />;
      case "google_ads": return <TrendingUp className="h-4 w-4" />;
      case "bing": return <TrendingUp className="h-4 w-4" />;
      case "google_trends": return <BarChart3 className="h-4 w-4" />;
      default: return <Search className="h-4 w-4" />;
    }
  };

  const filteredKeywords = keywords.filter(keyword => {
    if (researchType === "ai_tools") {
      return ["chatgpt", "claude", "gemini", "perplexity"].includes(keyword.source);
    } else if (researchType === "search_engines") {
      return ["google_ads", "bing", "google_trends"].includes(keyword.source);
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Keyword Research</h1>
        <p className="text-muted-foreground">
          Research keywords across AI tools and search engines with DataForSEO
        </p>
      </div>

      {/* Research Interface */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Research Keywords
          </CardTitle>
          <CardDescription>
            Enter keywords to research across AI tools and search engines
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Keyword Input */}
          <div className="flex gap-2">
            <Input
              placeholder="Enter keyword to research..."
              value={newKeyword}
              onChange={(e) => setNewKeyword(e.target.value)}
              className="flex-1"
            />
            <Button 
              onClick={handleKeywordResearch} 
              disabled={loading || !newKeyword.trim()}
              className="min-w-[120px]"
            >
              {loading ? (
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Search className="h-4 w-4 mr-2" />
              )}
              {loading ? "Researching..." : "Research"}
            </Button>
          </div>

          {/* Research Type Selection */}
          <div className="space-y-3">
            <label className="text-sm font-medium">Research Type</label>
            <div className="flex gap-4">
              <label className="flex items-center space-x-2">
                <input
                  type="radio"
                  name="researchType"
                  value="all"
                  checked={researchType === "all"}
                  onChange={(e) => setResearchType(e.target.value as any)}
                />
                <span className="text-sm">All Sources</span>
              </label>
              <label className="flex items-center space-x-2">
                <input
                  type="radio"
                  name="researchType"
                  value="ai_tools"
                  checked={researchType === "ai_tools"}
                  onChange={(e) => setResearchType(e.target.value as any)}
                />
                <span className="text-sm">AI Tools Only</span>
              </label>
              <label className="flex items-center space-x-2">
                <input
                  type="radio"
                  name="researchType"
                  value="search_engines"
                  checked={researchType === "search_engines"}
                  onChange={(e) => setResearchType(e.target.value as any)}
                />
                <span className="text-sm">Search Engines Only</span>
              </label>
            </div>
          </div>

          {/* Source Selection */}
          <div className="space-y-3">
            <label className="text-sm font-medium">Data Sources</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries(selectedSources).map(([source, selected]) => (
                <label key={source} className="flex items-center space-x-2">
                  <Checkbox
                    checked={selected}
                    onCheckedChange={(checked) => 
                      setSelectedSources(prev => ({ ...prev, [source]: checked }))
                    }
                  />
                  <span className="text-sm capitalize">
                    {source.replace("_", " ")}
                  </span>
                </label>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Research Results</h2>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
            <Button variant="outline" size="sm" onClick={fetchKeywords}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
        </div>

        {filteredKeywords.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Search className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No keywords found</h3>
              <p className="text-muted-foreground text-center">
                Start by researching a keyword using the form above
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {filteredKeywords.map((keyword) => (
              <Card key={keyword.id} className="hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      {getSourceIcon(keyword.source)}
                      <div>
                        <h3 className="font-semibold text-lg">{keyword.keyword}</h3>
                        <p className="text-sm text-muted-foreground">
                          {keyword.source.replace("_", " ")} • {keyword.type}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {keyword.competition && (
                        <Badge className={getCompetitionColor(keyword.competition)}>
                          {keyword.competition} competition
                        </Badge>
                      )}
                      {keyword.aiRelevance && (
                        <Badge className={getRelevanceColor(keyword.aiRelevance)}>
                          {keyword.aiRelevance} relevance
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    {keyword.searchVolume && (
                      <div className="space-y-1">
                        <span className="text-muted-foreground">Search Volume</span>
                        <div className="font-semibold text-lg">
                          {keyword.searchVolume.toLocaleString()}
                        </div>
                      </div>
                    )}
                    {keyword.cpc && (
                      <div className="space-y-1">
                        <span className="text-muted-foreground">CPC</span>
                        <div className="font-semibold text-lg">
                          ${(keyword.cpc / 100).toFixed(2)}
                        </div>
                      </div>
                    )}
                    {keyword.aiMentions && (
                      <div className="space-y-1">
                        <span className="text-muted-foreground">AI Mentions</span>
                        <div className="font-semibold text-lg">
                          {keyword.aiMentions}
                        </div>
                      </div>
                    )}
                    {keyword.trendScore && (
                      <div className="space-y-1">
                        <span className="text-muted-foreground">Trend Score</span>
                        <div className="font-semibold text-lg">
                          {keyword.trendScore}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 pt-4 border-t">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Created {new Date(keyword.createdAt).toLocaleDateString()}</span>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="sm">
                          <Eye className="h-3 w-3 mr-1" />
                          View Details
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Target className="h-3 w-3 mr-1" />
                          Track
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default KeywordsPage;
