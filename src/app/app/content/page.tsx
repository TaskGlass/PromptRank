"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Plus, 
  Save, 
  Edit, 
  Trash2, 
  Eye, 
  Target,
  TrendingUp,
  Brain,
  FileText,
  MessageSquare,
  Mail,
  Globe,
  RefreshCw,
  Download,
  Share,
  Bookmark,
  Star
} from "lucide-react";

interface ContentPiece {
  id: string;
  title: string;
  content: string;
  type: "blog" | "social" | "email" | "landing";
  keywords: string[];
  status: "draft" | "published" | "archived";
  views: number;
  engagement: number;
  mentions: number;
  createdAt: string;
}

interface ContentSuggestion {
  title: string;
  content: string;
  keywords: string[];
  type: "blog" | "social" | "email" | "landing";
  priority: number;
  reasoning: string;
}

interface SavedKeyword {
  id: string;
  keyword: string;
  category: string;
  priority: number;
  notes?: string;
  createdAt: string;
}

export default function ContentPage() {
  const [contentPieces, setContentPieces] = useState<ContentPiece[]>([]);
  const [suggestions, setSuggestions] = useState<ContentSuggestion[]>([]);
  const [savedKeywords, setSavedKeywords] = useState<SavedKeyword[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedType, setSelectedType] = useState<"blog" | "social" | "email" | "landing">("blog");
  
  // Form states
  const [newContent, setNewContent] = useState({
    title: "",
    content: "",
    type: "blog" as const,
    keywords: [] as string[],
  });
  
  const [newKeyword, setNewKeyword] = useState({
    keyword: "",
    category: "research",
    priority: 1,
    notes: "",
  });

  useEffect(() => {
    fetchContentPieces();
    fetchSavedKeywords();
  }, []);

  const fetchContentPieces = async () => {
    try {
      const response = await fetch("/api/app/content");
      const data = await response.json();
      setContentPieces(data.contentPieces || []);
    } catch (error) {
      console.error("Error fetching content pieces:", error);
    }
  };

  const fetchSavedKeywords = async () => {
    try {
      const response = await fetch("/api/app/saved-keywords");
      const data = await response.json();
      setSavedKeywords(data.keywords || []);
    } catch (error) {
      console.error("Error fetching saved keywords:", error);
    }
  };

  const fetchSuggestions = async (type: string) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/app/content?action=suggestions&type=${type}`);
      const data = await response.json();
      setSuggestions(data.suggestions || []);
    } catch (error) {
      console.error("Error fetching suggestions:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateContent = async () => {
    if (!newContent.title || !newContent.content) return;

    setLoading(true);
    try {
      const response = await fetch("/api/app/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create",
          ...newContent
        }),
      });

      if (response.ok) {
        setNewContent({ title: "", content: "", type: "blog", keywords: [] });
        fetchContentPieces();
      }
    } catch (error) {
      console.error("Error creating content:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveKeyword = async () => {
    if (!newKeyword.keyword.trim()) return;

    setLoading(true);
    try {
      const response = await fetch("/api/app/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "save_keyword",
          ...newKeyword
        }),
      });

      if (response.ok) {
        setNewKeyword({ keyword: "", category: "research", priority: 1, notes: "" });
        fetchSavedKeywords();
      }
    } catch (error) {
      console.error("Error saving keyword:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateAI = async (prompt: string) => {
    setLoading(true);
    try {
      const response = await fetch("/api/app/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "generate_ai",
          prompt,
          contentType: selectedType
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setNewContent(prev => ({
          ...prev,
          content: data.content
        }));
      }
    } catch (error) {
      console.error("Error generating AI content:", error);
    } finally {
      setLoading(false);
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "blog": return <FileText className="h-4 w-4" />;
      case "social": return <MessageSquare className="h-4 w-4" />;
      case "email": return <Mail className="h-4 w-4" />;
      case "landing": return <Globe className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "published": return "bg-green-100 text-green-800 border-green-200";
      case "draft": return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "archived": return "bg-gray-100 text-gray-800 border-gray-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Content Creation</h1>
        <p className="text-muted-foreground">
          Create content based on your keyword research and brand tracking data
        </p>
      </div>

      <Tabs defaultValue="create" className="space-y-6">
        <TabsList>
          <TabsTrigger value="create">Create Content</TabsTrigger>
          <TabsTrigger value="suggestions">AI Suggestions</TabsTrigger>
          <TabsTrigger value="saved">Saved Content</TabsTrigger>
          <TabsTrigger value="keywords">Keywords</TabsTrigger>
        </TabsList>

        {/* Create Content Tab */}
        <TabsContent value="create" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5" />
                Create New Content
              </CardTitle>
              <CardDescription>
                Generate content based on your research data
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Title</label>
                  <Input
                    placeholder="Enter content title..."
                    value={newContent.title}
                    onChange={(e) => setNewContent(prev => ({ ...prev, title: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Type</label>
                  <Select
                    value={newContent.type}
                    onValueChange={(value: "blog" | "social" | "email" | "landing") => 
                      setNewContent(prev => ({ ...prev, type: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="blog">Blog Post</SelectItem>
                      <SelectItem value="social">Social Media</SelectItem>
                      <SelectItem value="email">Email</SelectItem>
                      <SelectItem value="landing">Landing Page</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">Content</label>
                <Textarea
                  placeholder="Enter your content..."
                  value={newContent.content}
                  onChange={(e) => setNewContent(prev => ({ ...prev, content: e.target.value }))}
                  rows={8}
                />
              </div>

              <div className="flex gap-2">
                <Button 
                  onClick={handleCreateContent}
                  disabled={loading || !newContent.title || !newContent.content}
                >
                  {loading ? (
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4 mr-2" />
                  )}
                  Save Content
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => handleGenerateAI(newContent.title || "content creation")}
                  disabled={loading}
                >
                  <Brain className="h-4 w-4 mr-2" />
                  Generate with AI
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* AI Suggestions Tab */}
        <TabsContent value="suggestions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5" />
                AI Content Suggestions
              </CardTitle>
              <CardDescription>
                Content ideas based on your keyword research and brand tracking
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2 mb-4">
                <Select value={selectedType} onValueChange={(value: "blog" | "social" | "email" | "landing") => {
                  setSelectedType(value);
                  fetchSuggestions(value);
                }}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="blog">Blog Posts</SelectItem>
                    <SelectItem value="social">Social Media</SelectItem>
                    <SelectItem value="email">Email Content</SelectItem>
                    <SelectItem value="landing">Landing Pages</SelectItem>
                  </SelectContent>
                </Select>
                <Button 
                  onClick={() => fetchSuggestions(selectedType)}
                  disabled={loading}
                >
                  {loading ? (
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Target className="h-4 w-4 mr-2" />
                  )}
                  Get Suggestions
                </Button>
              </div>

              <div className="space-y-4">
                {suggestions.map((suggestion, index) => (
                  <Card key={index} className="border-l-4 border-l-blue-500">
                    <CardContent className="pt-4">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          {getTypeIcon(suggestion.type)}
                          <h3 className="font-semibold">{suggestion.title}</h3>
                          <Badge variant="outline">Priority: {suggestion.priority}</Badge>
                        </div>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => {
                            setNewContent(prev => ({
                              ...prev,
                              title: suggestion.title,
                              content: suggestion.content,
                              type: suggestion.type,
                              keywords: suggestion.keywords
                            }));
                          }}
                        >
                          <Plus className="h-3 w-3 mr-1" />
                          Use This
                        </Button>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{suggestion.reasoning}</p>
                      <div className="bg-gray-50 p-3 rounded-md">
                        <p className="text-sm">{suggestion.content.substring(0, 200)}...</p>
                      </div>
                      <div className="flex gap-1 mt-2">
                        {suggestion.keywords.map((keyword, i) => (
                          <Badge key={i} variant="secondary" className="text-xs">
                            {keyword}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Saved Content Tab */}
        <TabsContent value="saved" className="space-y-6">
          <div className="space-y-4">
            {contentPieces.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No content created</h3>
                  <p className="text-muted-foreground text-center">
                    Start creating content to see it here
                  </p>
                </CardContent>
              </Card>
            ) : (
              contentPieces.map((piece) => (
                <Card key={piece.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-2">
                        {getTypeIcon(piece.type)}
                        <h3 className="font-semibold text-lg">{piece.title}</h3>
                        <Badge className={getStatusColor(piece.status)}>
                          {piece.status}
                        </Badge>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-muted-foreground">
                          {piece.views} views • {piece.engagement} engagement
                        </div>
                      </div>
                    </div>
                    
                    <div className="mb-4">
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {piece.content.substring(0, 200)}...
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t">
                      <div className="flex gap-1">
                        {piece.keywords.map((keyword, i) => (
                          <Badge key={i} variant="secondary" className="text-xs">
                            {keyword}
                          </Badge>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          <Eye className="h-3 w-3 mr-1" />
                          View
                        </Button>
                        <Button variant="outline" size="sm">
                          <Edit className="h-3 w-3 mr-1" />
                          Edit
                        </Button>
                        <Button variant="outline" size="sm">
                          <Share className="h-3 w-3 mr-1" />
                          Share
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Keywords Tab */}
        <TabsContent value="keywords" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bookmark className="h-5 w-5" />
                Saved Keywords
              </CardTitle>
              <CardDescription>
                Manage your saved keywords for content creation
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Input
                  placeholder="Keyword..."
                  value={newKeyword.keyword}
                  onChange={(e) => setNewKeyword(prev => ({ ...prev, keyword: e.target.value }))}
                />
                <Select
                  value={newKeyword.category}
                  onValueChange={(value) => setNewKeyword(prev => ({ ...prev, category: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="research">Research</SelectItem>
                    <SelectItem value="content">Content</SelectItem>
                    <SelectItem value="tracking">Tracking</SelectItem>
                  </SelectContent>
                </Select>
                <Select
                  value={newKeyword.priority.toString()}
                  onValueChange={(value) => setNewKeyword(prev => ({ ...prev, priority: parseInt(value) }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">Priority 1</SelectItem>
                    <SelectItem value="2">Priority 2</SelectItem>
                    <SelectItem value="3">Priority 3</SelectItem>
                    <SelectItem value="4">Priority 4</SelectItem>
                    <SelectItem value="5">Priority 5</SelectItem>
                  </SelectContent>
                </Select>
                <Button 
                  onClick={handleSaveKeyword}
                  disabled={loading || !newKeyword.keyword.trim()}
                >
                  {loading ? (
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Plus className="h-4 w-4 mr-2" />
                  )}
                  Save Keyword
                </Button>
              </div>

              <div className="space-y-2">
                {savedKeywords.map((keyword) => (
                  <Card key={keyword.id} className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="font-medium">{keyword.keyword}</span>
                        <Badge variant="outline">{keyword.category}</Badge>
                        <div className="flex items-center gap-1">
                          {Array.from({ length: keyword.priority }).map((_, i) => (
                            <Star key={i} className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                          ))}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                    {keyword.notes && (
                      <p className="text-sm text-muted-foreground mt-2">{keyword.notes}</p>
                    )}
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
