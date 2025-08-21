import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { apiRequest } from '@/lib/queryClient';
import { useDemoStore } from '@/store/demoStore';
import { toast } from '@/hooks/use-toast';
import { Play, Sparkles, Monitor, Smartphone, Tv, Settings } from 'lucide-react';

interface UltraHDRenderSettings {
  resolution: '1080p' | '1440p' | '4K' | '8K';
  colorSpace: 'sRGB' | 'DCI-P3' | 'rec2020';
  hdr: boolean;
  postEffects: {
    motionBlur: boolean;
    antiAliasing: 'none' | 'fxaa' | 'msaa' | 'ssaa';
    colorGrading: 'none' | 'cinematic' | 'vibrant' | 'professional';
    noiseReduction: boolean;
    sharpening: number;
  };
}

export function UltraHDRenderer({ effectId }: { effectId: string }) {
  const { watermarkConfig } = useDemoStore();
  
  const [settings, setSettings] = useState<UltraHDRenderSettings>({
    resolution: '4K',
    colorSpace: 'sRGB',
    hdr: false,
    postEffects: {
      motionBlur: true,
      antiAliasing: 'msaa',
      colorGrading: 'cinematic',
      noiseReduction: true,
      sharpening: 80
    }
  });

  const [isRendering, setIsRendering] = useState(false);
  const [progress, setProgress] = useState(0);

  const renderMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', '/api/render/ultra-hd', {
        effectId,
        resolution: settings.resolution,
        postEffects: settings.postEffects,
        watermark: watermarkConfig
      });
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Ultra-HD Render Complete!",
        description: `Generated ${data.frames} frames in ultra-high definition`,
      });
      setIsRendering(false);
      setProgress(100);
    },
    onError: (error) => {
      toast({
        title: "Ultra-HD Render Failed",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive"
      });
      setIsRendering(false);
      setProgress(0);
    }
  });

  const handleRender = () => {
    setIsRendering(true);
    setProgress(0);
    
    // Simulate progress
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 95) {
          clearInterval(interval);
          return prev;
        }
        return prev + Math.random() * 10;
      });
    }, 1000);

    renderMutation.mutate();
  };

  const resolutionSpecs = {
    '1080p': { width: 1920, height: 1080, pixels: '2.1M', quality: 'HD' },
    '1440p': { width: 2560, height: 1440, pixels: '3.7M', quality: 'QHD' },
    '4K': { width: 3840, height: 2160, pixels: '8.3M', quality: 'Ultra HD' },
    '8K': { width: 7680, height: 4320, pixels: '33.2M', quality: 'Ultra HD 8K' }
  };

  const currentSpec = resolutionSpecs[settings.resolution];

  return (
    <Card className="w-full" data-testid="ultra-hd-renderer">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-500" />
          Ultra-HD Professional Renderer
        </CardTitle>
        <CardDescription>
          Generate cinema-quality demos with professional post-processing effects
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Resolution Selection */}
        <div className="space-y-3">
          <label className="text-sm font-medium">Resolution & Quality</label>
          <Select
            value={settings.resolution}
            onValueChange={(value) => setSettings(prev => ({ ...prev, resolution: value as any }))}
            data-testid="resolution-select"
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1080p">
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-2">
                    <Monitor className="w-4 h-4" />
                    <span>1080p Full HD</span>
                  </div>
                  <Badge variant="outline">2.1M pixels</Badge>
                </div>
              </SelectItem>
              <SelectItem value="1440p">
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-2">
                    <Monitor className="w-4 h-4" />
                    <span>1440p Quad HD</span>
                  </div>
                  <Badge variant="outline">3.7M pixels</Badge>
                </div>
              </SelectItem>
              <SelectItem value="4K">
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-2">
                    <Tv className="w-4 h-4" />
                    <span>4K Ultra HD</span>
                  </div>
                  <Badge variant="secondary">8.3M pixels</Badge>
                </div>
              </SelectItem>
              <SelectItem value="8K">
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-2">
                    <Tv className="w-4 h-4" />
                    <span>8K Cinema</span>
                  </div>
                  <Badge variant="default">33.2M pixels</Badge>
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
          
          <div className="p-3 bg-muted rounded-lg">
            <div className="flex justify-between text-sm">
              <span>Dimensions:</span>
              <span className="font-mono">{currentSpec.width} × {currentSpec.height}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Total Pixels:</span>
              <span className="font-mono">{currentSpec.pixels}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Quality:</span>
              <span className="font-semibold">{currentSpec.quality}</span>
            </div>
          </div>
        </div>

        <Separator />

        {/* Color Settings */}
        <div className="space-y-3">
          <label className="text-sm font-medium">Color & Display</label>
          
          <div className="space-y-2">
            <label className="text-xs text-muted-foreground">Color Space</label>
            <Select
              value={settings.colorSpace}
              onValueChange={(value) => setSettings(prev => ({ ...prev, colorSpace: value as any }))}
              data-testid="color-space-select"
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="sRGB">sRGB (Standard)</SelectItem>
                <SelectItem value="DCI-P3">DCI-P3 (Cinema)</SelectItem>
                <SelectItem value="rec2020">Rec. 2020 (HDR)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm">HDR Processing</label>
              <p className="text-xs text-muted-foreground">High Dynamic Range enhancement</p>
            </div>
            <Switch
              checked={settings.hdr}
              onCheckedChange={(checked) => setSettings(prev => ({ ...prev, hdr: checked }))}
              data-testid="hdr-switch"
            />
          </div>
        </div>

        <Separator />

        {/* Post-Production Effects */}
        <div className="space-y-3">
          <label className="text-sm font-medium flex items-center gap-2">
            <Settings className="w-4 h-4" />
            Post-Production Effects
          </label>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <label className="text-sm">Motion Blur</label>
                <p className="text-xs text-muted-foreground">Cinematic motion smoothing</p>
              </div>
              <Switch
                checked={settings.postEffects.motionBlur}
                onCheckedChange={(checked) => setSettings(prev => ({
                  ...prev,
                  postEffects: { ...prev.postEffects, motionBlur: checked }
                }))}
                data-testid="motion-blur-switch"
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <label className="text-sm">Noise Reduction</label>
                <p className="text-xs text-muted-foreground">AI-powered denoising</p>
              </div>
              <Switch
                checked={settings.postEffects.noiseReduction}
                onCheckedChange={(checked) => setSettings(prev => ({
                  ...prev,
                  postEffects: { ...prev.postEffects, noiseReduction: checked }
                }))}
                data-testid="noise-reduction-switch"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between">
                <label className="text-sm">Anti-Aliasing</label>
                <Badge variant="outline" className="text-xs">
                  {settings.postEffects.antiAliasing.toUpperCase()}
                </Badge>
              </div>
              <Select
                value={settings.postEffects.antiAliasing}
                onValueChange={(value) => setSettings(prev => ({
                  ...prev,
                  postEffects: { ...prev.postEffects, antiAliasing: value as any }
                }))}
                data-testid="anti-aliasing-select"
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None (Fastest)</SelectItem>
                  <SelectItem value="fxaa">FXAA (Good)</SelectItem>
                  <SelectItem value="msaa">MSAA (Better)</SelectItem>
                  <SelectItem value="ssaa">SSAA (Best)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between">
                <label className="text-sm">Color Grading</label>
                <Badge variant="outline" className="text-xs capitalize">
                  {settings.postEffects.colorGrading}
                </Badge>
              </div>
              <Select
                value={settings.postEffects.colorGrading}
                onValueChange={(value) => setSettings(prev => ({
                  ...prev,
                  postEffects: { ...prev.postEffects, colorGrading: value as any }
                }))}
                data-testid="color-grading-select"
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  <SelectItem value="cinematic">Cinematic</SelectItem>
                  <SelectItem value="vibrant">Vibrant</SelectItem>
                  <SelectItem value="professional">Professional</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between">
                <label className="text-sm">Sharpening</label>
                <Badge variant="outline" className="text-xs">
                  {settings.postEffects.sharpening}%
                </Badge>
              </div>
              <Slider
                value={[settings.postEffects.sharpening]}
                onValueChange={(value) => setSettings(prev => ({
                  ...prev,
                  postEffects: { ...prev.postEffects, sharpening: value[0] }
                }))}
                max={200}
                step={5}
                className="w-full"
                data-testid="sharpening-slider"
              />
            </div>
          </div>
        </div>

        {/* Progress and Action */}
        {isRendering && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Ultra-HD Rendering...</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="w-full" />
          </div>
        )}

        <Button 
          onClick={handleRender} 
          disabled={isRendering}
          className="w-full"
          size="lg"
          data-testid="start-ultra-hd-render"
        >
          <Play className="w-4 h-4 mr-2" />
          {isRendering ? 'Rendering Ultra-HD...' : 'Start Ultra-HD Render'}
        </Button>

        {/* Estimated Processing Time */}
        <div className="text-center text-xs text-muted-foreground">
          Estimated processing time: {settings.resolution === '8K' ? '15-30' : settings.resolution === '4K' ? '8-15' : '3-8'} minutes
        </div>
      </CardContent>
    </Card>
  );
}