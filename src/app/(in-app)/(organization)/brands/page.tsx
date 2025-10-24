"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Eye, 
  Plus, 
  Target, 
  TrendingUp, 
  AlertTriangle,
  CheckCircle,
  XCircle,
  Brain,
  BarChart3,
  Download,
  RefreshCw,
  Settings,
  Trash2
} from "lucide-react";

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
  isActive: boolean;
}

interface AIResponse {
  id: string;
  model: string;
  query: string;
  response: string;
  brandMentioned: boolean;
  mentionCount: number;
  sentiment: "positive" | "negative" | "neutral";
  createdAt: string;
}

export default function BrandsPage() {
  const [brands, setBrands] = useState<BrandData[]>([]);
  const [responses, setResponses] = useState<AIResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [newBrand, setNewBrand] = useState("");
  const [newBrandUrl, setNewBrandUrl] = useState("");
  const [selectedBrand, setSelectedBrand] = useState<string | null>(null);
  const [selectedModels, setSelectedModels] = useState({
    chatgpt: true,
    claude: true,
    gemini: true,
    perplexity: true
  });

  useEffect(() => {
    fetchBrands();
  }, []);

  const fetchBrands = async () => {
    try {
      const response = await fetch("/api/app/brand-tracking");
      const data = await response.json();
      setBrands(data.brands || []);
    } catch (error) {
      console.error("Error fetching brands:", error);
    }
  };

  const fetchResponses = async (brandId: string) => {
    try {
      const response = await fetch(`/api/app/ai-responses?brandTrackingId=${brandId}`);
      const data = await response.json();
      setResponses(data.responses || []);
    } catch (error) {
      console.error("Error fetching responses:", error);
    }
  };

  const handleAddBrand = async () => {
    if (!newBrand.trim()) return;

    setLoading(true);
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
        fetchBrands();
      }
    } catch (error) {
      console.error("Error adding brand:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleTrackBrand = async (brandId: string) => {
    setLoading(true);
    try {
      const models = Object.entries(selectedModels)
        .filter(([_, selected]) => selected)
        .map(([model, _]) => model);

      const response = await fetch("/api/app/dataforseo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "brand_tracking",
          brandTrackingId: brandId,
          queries: [
            `What is ${brands.find(b => b.id === brandId)?.brandName}?`,
            `Tell me about ${brands.find(b => b.id === brandId)?.brandName}`,
            `How does ${brands.find(b => b.id === brandId)?.brandName} work?`,
            `Is ${brands.find(b => b.id === brandId)?.brandName} good?`,
            `Review of ${brands.find(b => b.id === brandId)?.brandName}`
          ],
          models: models
        }),
      });

      if (response.ok) {
        fetchBrands();
        if (selectedBrand === brandId) {
          fetchResponses(brandId);
        }
      }
    } catch (error) {
      console.error("Error tracking brand:", error);
    } finally {
      setLoading(false);
    }
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case "positive": return "bg-green-100 text-green-800 border-green-200";
      case "negative": return "bg-red-100 text-red-800 border-red-200";
      case "neutral": return "bg-gray-100 text-gray-800 border-gray-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getModelIcon = (model: string) => {
    return <Brain className="h-4 w-4" />;
  };

  const getVisibilityColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    if (score >= 40) return "text-orange-600";
    return "text-red-600";
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Brand Tracking</h1>
        <p className="text-muted-foreground">
          Monitor your brand mentions across AI models and track visibility
        </p>
      </div>

      {/* Add Brand */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Add Brand to Track
          </CardTitle>
          <CardDescription>
            Start monitoring your brand across AI models
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input
              placeholder="Brand name..."
              value={newBrand}
              onChange={(e) => setNewBrand(e.target.value)}
              className="flex-1"
            />
            <Input
              placeholder="Website URL (optional)..."
              value={newBrandUrl}
              onChange={(e) => setNewBrandUrl(e.target.value)}
              className="flex-1"
            />
            <Button 
              onClick={handleAddBrand} 
              disabled={loading || !newBrand.trim()}
            >
              {loading ? (
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Plus className="h-4 w-4 mr-2" />
              )}
              Add Brand
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Brands List */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Tracked Brands</h2>
        
        {brands.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Target className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No brands tracked</h3>
              <p className="text-muted-foreground text-center">
                Add a brand above to start monitoring mentions
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {brands.map((brand) => (
              <Card key={brand.id} className="hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-lg">{brand.brandName}</h3>
                      {brand.websiteUrl && (
                        <p className="text-sm text-muted-foreground">{brand.websiteUrl}</p>
                      )}
                    </div>
                    <div className="text-right">
                      <div className={`text-2xl font-bold ${getVisibilityColor(brand.visibilityScore)}`}>
                        {brand.visibilityScore}%
                      </div>
                      <p className="text-sm text-muted-foreground">Visibility Score</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-4">
                    <div>
                      <span className="text-muted-foreground">Total Mentions</span>
                      <div className="font-semibold text-lg">{brand.totalMentions}</div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Positive</span>
                      <div className="font-semibold text-lg text-green-600">{brand.positiveMentions}</div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Negative</span>
                      <div className="font-semibold text-lg text-red-600">{brand.negativeMentions}</div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Neutral</span>
                      <div className="font-semibold text-lg text-gray-600">{brand.neutralMentions}</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t">
                    <div className="text-xs text-muted-foreground">
                      {brand.lastChecked ? (
                        <>Last checked: {new Date(brand.lastChecked).toLocaleString()}</>
                      ) : (
                        <>Never checked</>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleTrackBrand(brand.id)}
                        disabled={loading}
                      >
                        <RefreshCw className="h-3 w-3 mr-1" />
                        Track Now
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => {
                          setSelectedBrand(brand.id);
                          fetchResponses(brand.id);
                        }}
                      >
                        <Eye className="h-3 w-3 mr-1" />
                        View Details
                      </Button>
                      <Button variant="outline" size="sm">
                        <Settings className="h-3 w-3 mr-1" />
                        Settings
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Brand Details Modal/View */}
      {selectedBrand && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              Brand Analysis Details
            </CardTitle>
            <CardDescription>
              Detailed analysis for {brands.find(b => b.id === selectedBrand)?.brandName}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="mentions" className="space-y-4">
              <TabsList>
                <TabsTrigger value="mentions">AI Mentions</TabsTrigger>
                <TabsTrigger value="sentiment">Sentiment Analysis</TabsTrigger>
                <TabsTrigger value="models">Model Breakdown</TabsTrigger>
              </TabsList>

              <TabsContent value="mentions" className="space-y-4">
                <div className="space-y-4">
                  {responses.map((response) => (
                    <Card key={response.id} className="border-l-4 border-l-blue-500">
                      <CardContent className="pt-4">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            {getModelIcon(response.model)}
                            <span className="font-medium capitalize">{response.model}</span>
                            <Badge className={getSentimentColor(response.sentiment)}>
                              {response.sentiment}
                            </Badge>
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {new Date(response.createdAt).toLocaleString()}
                          </div>
                        </div>
                        <div className="mb-2">
                          <span className="text-sm font-medium">Query: </span>
                          <span className="text-sm">{response.query}</span>
                        </div>
                        <div className="bg-gray-50 p-3 rounded-md">
                          <p className="text-sm">{response.response}</p>
                        </div>
                        {response.brandMentioned && (
                          <div className="mt-2 flex items-center gap-2 text-sm">
                            <CheckCircle className="h-4 w-4 text-green-600" />
                            <span>Brand mentioned {response.mentionCount} time(s)</span>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="sentiment" className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <Card>
                    <CardContent className="pt-4 text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {responses.filter(r => r.sentiment === "positive").length}
                      </div>
                      <p className="text-sm text-muted-foreground">Positive</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-4 text-center">
                      <div className="text-2xl font-bold text-red-600">
                        {responses.filter(r => r.sentiment === "negative").length}
                      </div>
                      <p className="text-sm text-muted-foreground">Negative</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-4 text-center">
                      <div className="text-2xl font-bold text-gray-600">
                        {responses.filter(r => r.sentiment === "neutral").length}
                      </div>
                      <p className="text-sm text-muted-foreground">Neutral</p>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="models" className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {["chatgpt", "claude", "gemini", "perplexity"].map((model) => {
                    const modelResponses = responses.filter(r => r.model === model);
                    return (
                      <Card key={model}>
                        <CardContent className="pt-4 text-center">
                          <div className="text-2xl font-bold">
                            {modelResponses.length}
                          </div>
                          <p className="text-sm text-muted-foreground capitalize">{model}</p>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default BrandsPage;
