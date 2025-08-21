import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { apiRequest } from '@/lib/queryClient';
import { toast } from '@/hooks/use-toast';
import { 
  Download, 
  FileVideo, 
  FileImage, 
  Globe, 
  Smartphone, 
  MonitorSpeaker,
  Instagram,
  Youtube,
  Twitter,
  Facebook,
  Linkedin,
  Play,
  Check,
  Clock,
  AlertTriangle
} from 'lucide-react';

interface ExportFormat {
  id: string;
  name: string;
  extension: string;
  category: 'video' | 'image' | 'web' | 'social' | 'interactive';
  quality: 'low' | 'medium' | 'high' | 'lossless';
  compatibility: string[];
  selected?: boolean;
}

interface ExportJob {
  id: string;
  progress: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  results: Array<{ format: string; path: string; size: number; }>;
}

export function MultiFormatExporter({ sourceFrames }: { sourceFrames: string[] }) {
  const [selectedFormats, setSelectedFormats] = useState<string[]>([]);
  const [targetUse, setTargetUse] = useState<'web' | 'social' | 'professional' | 'email'>('web');
  const [currentJob, setCurrentJob] = useState<ExportJob | null>(null);

  const { data: formats } = useQuery({
    queryKey: ['/api/formats'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/formats');
      return response.json();
    }
  });

  const { data: recommendations } = useQuery({
    queryKey: ['/api/export/formats/recommendations', targetUse],
    queryFn: async () => {
      const response = await apiRequest('GET', `/api/export/formats/recommendations?effectType=particle&targetUse=${targetUse}`);
      return response.json();
    }
  });

  const { data: socialPlatforms } = useQuery({
    queryKey: ['/api/social-platforms'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/social-platforms');
      return response.json();
    }
  });

  const exportMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', '/api/export/multi-format', {
        sourceFrames,
        formats: selectedFormats,
        outputPath: './storage/exports'
      });
      return response.json();
    },
    onSuccess: (job: ExportJob) => {
      setCurrentJob(job);
      pollJobStatus(job.id);
      toast({
        title: "Export Started",
        description: `Exporting to ${selectedFormats.length} formats`,
      });
    },
    onError: (error) => {
      toast({
        title: "Export Failed",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive"
      });
    }
  });

  const socialExportMutation = useMutation({
    mutationFn: async ({ platform, formatType }: { platform: string; formatType: string }) => {
      const response = await apiRequest('POST', `/api/export/social/${platform}`, {
        sourceFrames,
        formatType,
        outputPath: './storage/exports/social'
      });
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Social Export Complete",
        description: `Optimized for ${data.specs.platform} ${data.specs.formatType}`,
      });
    }
  });

  const pollJobStatus = async (jobId: string) => {
    const interval = setInterval(async () => {
      try {
        const response = await apiRequest('GET', `/api/export/${jobId}`);
        const job = await response.json();
        setCurrentJob(job);
        
        if (job.status === 'completed' || job.status === 'failed') {
          clearInterval(interval);
          if (job.status === 'completed') {
            toast({
              title: "Export Complete!",
              description: `Successfully exported ${job.results.length} files`,
            });
          }
        }
      } catch (error) {
        clearInterval(interval);
      }
    }, 2000);
  };

  const toggleFormat = (formatId: string) => {
    setSelectedFormats(prev =>
      prev.includes(formatId)
        ? prev.filter(id => id !== formatId)
        : [...prev, formatId]
    );
  };

  const formatsByCategory = formats?.reduce((acc: any, format: ExportFormat) => {
    if (!acc[format.category]) acc[format.category] = [];
    acc[format.category].push(format);
    return acc;
  }, {}) || {};

  const categoryIcons = {
    video: FileVideo,
    image: FileImage,
    web: Globe,
    social: Smartphone,
    interactive: MonitorSpeaker
  };

  const platformIcons = {
    instagram: Instagram,
    youtube: Youtube,
    twitter: Twitter,
    facebook: Facebook,
    linkedin: Linkedin
  };

  return (
    <div className="w-full space-y-6" data-testid="multi-format-exporter">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Download className="w-6 h-6 text-blue-500" />
            Multi-Format Professional Export
          </h2>
          <p className="text-muted-foreground">
            Export to multiple formats optimized for web, social, and professional use
          </p>
        </div>
        <Badge variant="secondary" className="px-3 py-1">
          {sourceFrames.length} frames ready
        </Badge>
      </div>

      <Tabs defaultValue="formats" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="formats" data-testid="formats-tab">Export Formats</TabsTrigger>
          <TabsTrigger value="social" data-testid="social-tab">Social Media</TabsTrigger>
          <TabsTrigger value="status" data-testid="status-tab">Export Status</TabsTrigger>
        </TabsList>

        <TabsContent value="formats" className="space-y-4">
          {/* Target Use Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Target Use Case</CardTitle>
              <CardDescription>Choose your primary use case for optimized recommendations</CardDescription>
            </CardHeader>
            <CardContent>
              <Select value={targetUse} onValueChange={(value: any) => setTargetUse(value)}>
                <SelectTrigger data-testid="target-use-select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="web">Web & Online</SelectItem>
                  <SelectItem value="social">Social Media</SelectItem>
                  <SelectItem value="professional">Professional Video</SelectItem>
                  <SelectItem value="email">Email Marketing</SelectItem>
                </SelectContent>
              </Select>
              
              {recommendations && (
                <div className="mt-3 p-3 bg-muted rounded-lg">
                  <p className="text-sm font-medium mb-2">Recommended formats for {targetUse}:</p>
                  <div className="flex flex-wrap gap-1">
                    {recommendations.recommendations.map((formatId: string) => (
                      <Badge key={formatId} variant="secondary" className="text-xs">
                        {formatId}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Format Categories */}
          <ScrollArea className="h-[500px]">
            <div className="space-y-4">
              {Object.entries(formatsByCategory).map(([category, categoryFormats]) => {
                const Icon = categoryIcons[category as keyof typeof categoryIcons];
                return (
                  <Card key={category}>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg flex items-center gap-2 capitalize">
                        <Icon className="w-5 h-5" />
                        {category} Formats
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {(categoryFormats as ExportFormat[]).map((format) => (
                          <div 
                            key={format.id}
                            className={`p-3 border rounded-lg cursor-pointer transition-all ${
                              selectedFormats.includes(format.id) 
                                ? 'border-primary bg-primary/5' 
                                : 'border-border hover:border-primary/50'
                            }`}
                            onClick={() => toggleFormat(format.id)}
                            data-testid={`format-${format.id}`}
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <Checkbox 
                                    checked={selectedFormats.includes(format.id)}
                                    onChange={() => {}}
                                  />
                                  <h4 className="font-medium text-sm">{format.name}</h4>
                                  <Badge variant="outline" className="text-xs">
                                    .{format.extension}
                                  </Badge>
                                </div>
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                  <Badge 
                                    variant={format.quality === 'lossless' ? 'default' : 'secondary'} 
                                    className="text-xs"
                                  >
                                    {format.quality}
                                  </Badge>
                                  <span>•</span>
                                  <span>{format.compatibility.join(', ')}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </ScrollArea>

          <div className="flex justify-between items-center">
            <div className="text-sm text-muted-foreground">
              {selectedFormats.length} format{selectedFormats.length !== 1 ? 's' : ''} selected
            </div>
            <Button 
              onClick={() => exportMutation.mutate()}
              disabled={selectedFormats.length === 0 || exportMutation.isPending}
              data-testid="start-export"
            >
              <Download className="w-4 h-4 mr-2" />
              {exportMutation.isPending ? 'Starting Export...' : 'Start Export'}
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="social" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Social Media Optimization</CardTitle>
              <CardDescription>
                Export optimized versions for specific social media platforms
              </CardDescription>
            </CardHeader>
            <CardContent>
              {socialPlatforms && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {socialPlatforms.platforms.map((platform: string) => {
                    const specs = socialPlatforms.specs[platform];
                    const Icon = platformIcons[platform as keyof typeof platformIcons];
                    
                    return (
                      <Card key={platform} className="border">
                        <CardHeader className="pb-3">
                          <CardTitle className="text-base flex items-center gap-2 capitalize">
                            <Icon className="w-5 h-5" />
                            {platform}
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          {Object.entries(specs.formats).map(([formatType, formatSpecs]: [string, any]) => (
                            <div key={formatType} className="space-y-2">
                              <div className="flex justify-between items-center">
                                <span className="text-sm font-medium capitalize">{formatType}</span>
                                <Badge variant="outline" className="text-xs">
                                  {formatSpecs.width}×{formatSpecs.height}
                                </Badge>
                              </div>
                              <div className="text-xs text-muted-foreground">
                                Max: {formatSpecs.duration}s • {specs.requirements.maxSize}MB
                              </div>
                              <Button 
                                size="sm" 
                                variant="outline" 
                                className="w-full"
                                onClick={() => socialExportMutation.mutate({ platform, formatType })}
                                disabled={socialExportMutation.isPending}
                                data-testid={`export-${platform}-${formatType}`}
                              >
                                Export {formatType}
                              </Button>
                            </div>
                          ))}
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="status" className="space-y-4">
          {currentJob ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {currentJob.status === 'completed' && <Check className="w-5 h-5 text-green-500" />}
                  {currentJob.status === 'processing' && <Clock className="w-5 h-5 text-blue-500 animate-spin" />}
                  {currentJob.status === 'failed' && <AlertTriangle className="w-5 h-5 text-red-500" />}
                  Export Status
                </CardTitle>
                <CardDescription>Job ID: {currentJob.id}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Progress</span>
                    <span>{Math.round(currentJob.progress)}%</span>
                  </div>
                  <Progress value={currentJob.progress} />
                </div>

                {currentJob.results.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="font-medium">Exported Files</h4>
                    <div className="space-y-1">
                      {currentJob.results.map((result, index) => (
                        <div key={index} className="flex justify-between items-center text-sm p-2 bg-muted rounded">
                          <span className="font-mono">{result.format}</span>
                          <span className="text-muted-foreground">
                            {(result.size / 1024 / 1024).toFixed(1)} MB
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card className="h-64 flex items-center justify-center">
              <div className="text-center space-y-2">
                <Download className="w-12 h-12 mx-auto text-muted-foreground" />
                <h3 className="font-medium">No Active Exports</h3>
                <p className="text-sm text-muted-foreground">
                  Start an export to see progress here
                </p>
              </div>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}