import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { apiRequest } from '@/lib/queryClient';
import { toast } from '@/hooks/use-toast';
import { 
  Brain, 
  Zap, 
  TrendingUp, 
  Shield, 
  Clock, 
  HardDrive,
  Cpu,
  Eye,
  Lightbulb,
  Star,
  CheckCircle,
  AlertTriangle,
  Info
} from 'lucide-react';

interface UserContext {
  userId: string;
  accountType: 'free' | 'hacker' | 'pro' | 'team';
  preferences: {
    defaultQuality: string;
    preferredFormats: string[];
    autoOptimize: boolean;
    renderPriority: 'speed' | 'quality' | 'balanced';
  };
  usage: {
    renderMinutesUsed: number;
    renderMinutesLimit: number;
    storageUsed: number;
    storageLimit: number;
  };
  capabilities: {
    maxResolution: string;
    concurrentRenders: number;
    aiOptimization: boolean;
    priorityQueue: boolean;
  };
}

interface OptimizationSuggestion {
  type: 'performance' | 'quality' | 'compatibility' | 'creative';
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  impact: string;
}

interface SmartOptimization {
  renderSettings: {
    resolution: string;
    frameRate: number;
    bitrate: string;
    quality: string;
  };
  postProcessing: {
    colorGrading: string;
    sharpening: number;
    noiseReduction: boolean;
    motionBlur: boolean;
  };
  watermark: {
    style: string;
    position: string;
    opacity: number;
  };
  suggestions: OptimizationSuggestion[];
}

export function AIOptimizer({ effectAnalysis }: { effectAnalysis?: any }) {
  const [optimization, setOptimization] = useState<SmartOptimization | null>(null);

  const { data: userContext, isLoading: loadingContext } = useQuery({
    queryKey: ['/api/ai/user-context'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/ai/user-context');
      return response.json();
    }
  });

  const optimizeMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', '/api/ai/optimize', {
        effectAnalysis
      });
      return response.json();
    },
    onSuccess: (data: SmartOptimization) => {
      setOptimization(data);
      toast({
        title: "AI Optimization Complete!",
        description: `Generated ${data.suggestions.length} optimization suggestions`,
      });
    },
    onError: (error) => {
      toast({
        title: "Optimization Failed",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive"
      });
    }
  });

  if (loadingContext) {
    return (
      <Card className="w-full">
        <CardContent className="flex items-center justify-center h-64">
          <div className="flex items-center gap-2">
            <Brain className="w-6 h-6 animate-pulse text-purple-500" />
            <span>Loading AI context...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  const accountTiers = {
    free: { color: 'bg-gray-100 text-gray-800', label: 'Free' },
    hacker: { color: 'bg-blue-100 text-blue-800', label: 'Hacker' },
    pro: { color: 'bg-purple-100 text-purple-800', label: 'Pro' },
    team: { color: 'bg-green-100 text-green-800', label: 'Team' }
  };

  const usagePercentage = userContext ? 
    (userContext.usage.renderMinutesUsed / userContext.usage.renderMinutesLimit) * 100 : 0;

  const storagePercentage = userContext ? 
    (userContext.usage.storageUsed / userContext.usage.storageLimit) * 100 : 0;

  const priorityColors = {
    high: 'text-red-600 bg-red-50 border-red-200',
    medium: 'text-yellow-600 bg-yellow-50 border-yellow-200',
    low: 'text-blue-600 bg-blue-50 border-blue-200'
  };

  const suggestionIcons = {
    performance: Zap,
    quality: Eye,
    compatibility: Shield,
    creative: Lightbulb
  };

  return (
    <div className="w-full space-y-6" data-testid="ai-optimizer">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Brain className="w-6 h-6 text-purple-500" />
            AI-Powered Optimization
          </h2>
          <p className="text-muted-foreground">
            Intelligent optimization based on your Replit account and project requirements
          </p>
        </div>
        {userContext && (
          <Badge 
            className={`px-3 py-1 ${accountTiers[userContext.accountType].color}`}
            data-testid="account-tier"
          >
            {accountTiers[userContext.accountType].label} Account
          </Badge>
        )}
      </div>

      {/* Account Overview */}
      {userContext && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Star className="w-5 h-5" />
              Account Status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Render Usage */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    Render Minutes
                  </span>
                  <span>{userContext.usage.renderMinutesUsed}/{userContext.usage.renderMinutesLimit}</span>
                </div>
                <Progress value={usagePercentage} className="h-2" />
                <div className="text-xs text-muted-foreground">
                  {Math.round(100 - usagePercentage)}% remaining this month
                </div>
              </div>

              {/* Storage Usage */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="flex items-center gap-1">
                    <HardDrive className="w-4 h-4" />
                    Storage
                  </span>
                  <span>{Math.round(userContext.usage.storageUsed)}MB/{userContext.usage.storageLimit}MB</span>
                </div>
                <Progress value={storagePercentage} className="h-2" />
                <div className="text-xs text-muted-foreground">
                  {Math.round(userContext.usage.storageLimit - userContext.usage.storageUsed)}MB available
                </div>
              </div>

              {/* Capabilities */}
              <div className="space-y-2">
                <div className="flex items-center gap-1 text-sm">
                  <Cpu className="w-4 h-4" />
                  Capabilities
                </div>
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span>Max Resolution:</span>
                    <Badge variant="outline">{userContext.capabilities.maxResolution}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Concurrent Renders:</span>
                    <Badge variant="outline">{userContext.capabilities.concurrentRenders}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>AI Optimization:</span>
                    <Badge variant={userContext.capabilities.aiOptimization ? "secondary" : "outline"}>
                      {userContext.capabilities.aiOptimization ? "Enabled" : "Disabled"}
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Optimization Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Smart Optimization</CardTitle>
          <CardDescription>
            Generate AI-powered recommendations based on your account tier and project needs
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button 
            onClick={() => optimizeMutation.mutate()}
            disabled={optimizeMutation.isPending || !effectAnalysis}
            className="w-full"
            data-testid="run-optimization"
          >
            <Brain className="w-4 h-4 mr-2" />
            {optimizeMutation.isPending ? 'Analyzing...' : 'Run AI Optimization'}
          </Button>
          
          {!effectAnalysis && (
            <Alert className="mt-3">
              <Info className="h-4 w-4" />
              <AlertDescription>
                Upload and analyze an effect first to get personalized optimization recommendations.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Optimization Results */}
      {optimization && (
        <>
          {/* Optimized Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-500" />
                Optimized Settings
              </CardTitle>
              <CardDescription>
                AI-recommended settings based on your account and project type
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Render Settings */}
                <div className="space-y-3">
                  <h4 className="font-medium text-sm">Render Settings</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Resolution:</span>
                      <Badge variant="secondary">{optimization.renderSettings.resolution}</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Frame Rate:</span>
                      <Badge variant="secondary">{optimization.renderSettings.frameRate} fps</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Bitrate:</span>
                      <Badge variant="secondary">{optimization.renderSettings.bitrate}</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Quality:</span>
                      <Badge variant="secondary" className="capitalize">{optimization.renderSettings.quality}</Badge>
                    </div>
                  </div>
                </div>

                {/* Post-Processing */}
                <div className="space-y-3">
                  <h4 className="font-medium text-sm">Post-Processing</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Color Grading:</span>
                      <Badge variant="secondary" className="capitalize">{optimization.postProcessing.colorGrading}</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Sharpening:</span>
                      <Badge variant="secondary">{optimization.postProcessing.sharpening}%</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Noise Reduction:</span>
                      <Badge variant={optimization.postProcessing.noiseReduction ? "secondary" : "outline"}>
                        {optimization.postProcessing.noiseReduction ? "Enabled" : "Disabled"}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Motion Blur:</span>
                      <Badge variant={optimization.postProcessing.motionBlur ? "secondary" : "outline"}>
                        {optimization.postProcessing.motionBlur ? "Enabled" : "Disabled"}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>

              {/* Watermark Settings */}
              <Separator />
              <div className="space-y-2">
                <h4 className="font-medium text-sm">Watermark Settings</h4>
                <div className="flex gap-4 text-sm">
                  <div className="flex gap-2">
                    <span>Style:</span>
                    <Badge variant="outline" className="capitalize">{optimization.watermark.style}</Badge>
                  </div>
                  <div className="flex gap-2">
                    <span>Position:</span>
                    <Badge variant="outline" className="capitalize">{optimization.watermark.position}</Badge>
                  </div>
                  <div className="flex gap-2">
                    <span>Opacity:</span>
                    <Badge variant="outline">{Math.round(optimization.watermark.opacity * 100)}%</Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* AI Suggestions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-yellow-500" />
                AI Optimization Suggestions
              </CardTitle>
              <CardDescription>
                {optimization.suggestions.length} recommendations to improve your demo pack
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-80">
                <div className="space-y-3">
                  {optimization.suggestions.map((suggestion, index) => {
                    const Icon = suggestionIcons[suggestion.type];
                    return (
                      <Alert 
                        key={index} 
                        className={`${priorityColors[suggestion.priority]} border`}
                        data-testid={`suggestion-${index}`}
                      >
                        <Icon className="h-4 w-4" />
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <h4 className="font-medium text-sm">{suggestion.title}</h4>
                            <div className="flex gap-1">
                              <Badge variant="outline" className="text-xs capitalize">
                                {suggestion.type}
                              </Badge>
                              <Badge 
                                variant={suggestion.priority === 'high' ? 'destructive' : 'outline'}
                                className="text-xs capitalize"
                              >
                                {suggestion.priority}
                              </Badge>
                            </div>
                          </div>
                          <AlertDescription className="text-xs">
                            {suggestion.description}
                          </AlertDescription>
                          <div className="text-xs font-medium">
                            Impact: {suggestion.impact}
                          </div>
                        </div>
                      </Alert>
                    );
                  })}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}