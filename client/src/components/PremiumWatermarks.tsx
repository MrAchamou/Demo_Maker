import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { apiRequest } from '@/lib/queryClient';
import { toast } from '@/hooks/use-toast';
import { 
  Droplets, 
  Sparkles, 
  Type, 
  Image, 
  Palette,
  Play,
  Eye,
  Download,
  Wand2
} from 'lucide-react';

interface WatermarkConfig {
  id: string;
  type: 'text' | 'logo' | 'animated' | 'signature' | 'brand_kit';
  style: string;
  position: string;
  opacity: number;
  animation: string;
  size: string;
  colors: string[];
}

interface BrandKit {
  id: string;
  name: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string[];
  };
  fonts: {
    primary: string;
    secondary: string;
  };
  logo: {
    text: string;
    variations: string[];
  };
  signature: string;
  style: string;
}

export function PremiumWatermarks() {
  const [selectedWatermark, setSelectedWatermark] = useState<string>('');
  const [selectedBrandKit, setSelectedBrandKit] = useState<string>('');
  const [customConfig, setCustomConfig] = useState<Partial<WatermarkConfig>>({
    opacity: 80,
    position: 'bottom-right',
    size: 'medium',
    animation: 'glow-pulse',
    colors: ['#00FFFF', '#8B5CF6', '#FF1493']
  });

  const { data: watermarkData } = useQuery({
    queryKey: ['/api/watermarks'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/watermarks');
      return response.json();
    }
  });

  const generateMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', '/api/watermarks/generate', {
        watermarkId: selectedWatermark,
        brandKitId: selectedBrandKit || undefined
      });
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Watermark Generated!",
        description: "Your premium watermark is ready to use",
      });
    },
    onError: (error) => {
      toast({
        title: "Generation Failed",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive"
      });
    }
  });

  const watermarks = watermarkData?.watermarks || [];
  const brandKits = watermarkData?.brandKits || [];

  const watermarkStyles = [
    { id: 'quantum', name: 'Quantum', description: 'Holographic gradient effect' },
    { id: 'neon', name: 'Neon', description: 'Glowing neon borders' },
    { id: 'glass', name: 'Glassmorphism', description: 'Frosted glass effect' },
    { id: 'minimal', name: 'Minimal', description: 'Clean typography' },
    { id: 'corporate', name: 'Corporate', description: 'Professional branding' },
    { id: 'artistic', name: 'Artistic', description: 'Creative gradient text' },
    { id: 'cinematic', name: 'Cinematic', description: 'Movie-quality titles' }
  ];

  const positions = [
    { id: 'top-left', name: 'Top Left' },
    { id: 'top-right', name: 'Top Right' },
    { id: 'bottom-left', name: 'Bottom Left' },
    { id: 'bottom-right', name: 'Bottom Right' },
    { id: 'center', name: 'Center' },
    { id: 'floating', name: 'Floating' }
  ];

  const animations = [
    { id: 'none', name: 'None' },
    { id: 'glow-pulse', name: 'Glow Pulse' },
    { id: 'fade', name: 'Fade In/Out' },
    { id: 'slide', name: 'Slide In' },
    { id: 'rotate', name: 'Rotate Reveal' },
    { id: 'scale', name: 'Scale Transform' },
    { id: 'morph', name: 'Morph Effect' }
  ];

  return (
    <div className="w-full space-y-6" data-testid="premium-watermarks">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Droplets className="w-6 h-6 text-cyan-500" />
            Premium Watermark System
          </h2>
          <p className="text-muted-foreground">
            Professional animated watermarks with brand kit integration
          </p>
        </div>
        <Badge variant="secondary" className="px-3 py-1">
          Cinema Quality
        </Badge>
      </div>

      <Tabs defaultValue="presets" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="presets" data-testid="presets-tab">Preset Watermarks</TabsTrigger>
          <TabsTrigger value="brand" data-testid="brand-tab">Brand Kits</TabsTrigger>
          <TabsTrigger value="custom" data-testid="custom-tab">Custom Design</TabsTrigger>
        </TabsList>

        <TabsContent value="presets" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {watermarks.map((watermark: any) => (
              <Card 
                key={watermark.id}
                className={`cursor-pointer transition-all hover:shadow-lg ${
                  selectedWatermark === watermark.id ? 'ring-2 ring-primary' : ''
                }`}
                onClick={() => setSelectedWatermark(watermark.id)}
                data-testid={`watermark-${watermark.id}`}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm flex items-center gap-2">
                      {watermark.type === 'text' && <Type className="w-4 h-4" />}
                      {watermark.type === 'logo' && <Image className="w-4 h-4" />}
                      {watermark.type === 'animated' && <Sparkles className="w-4 h-4" />}
                      {watermark.type === 'signature' && <Wand2 className="w-4 h-4" />}
                      {watermark.content}
                    </CardTitle>
                    <Badge variant="outline" className="text-xs capitalize">
                      {watermark.style}
                    </Badge>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-3">
                  <div className="h-20 bg-gradient-to-br from-gray-900 to-black rounded flex items-center justify-center relative overflow-hidden">
                    <div 
                      className="text-white font-semibold text-sm opacity-80"
                      style={{
                        background: `linear-gradient(45deg, ${watermark.colors.join(', ')})`,
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        backgroundClip: 'text'
                      }}
                    >
                      {watermark.content}
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center text-xs">
                    <div className="flex gap-1">
                      {watermark.colors.slice(0, 3).map((color: string, index: number) => (
                        <div 
                          key={index}
                          className="w-3 h-3 rounded-full border"
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      {watermark.animation}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="brand" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {brandKits.map((kit: BrandKit) => (
              <Card 
                key={kit.id}
                className={`cursor-pointer transition-all hover:shadow-lg ${
                  selectedBrandKit === kit.id ? 'ring-2 ring-primary' : ''
                }`}
                onClick={() => setSelectedBrandKit(kit.id)}
                data-testid={`brand-kit-${kit.id}`}
              >
                <CardHeader>
                  <CardTitle className="text-lg">{kit.name}</CardTitle>
                  <CardDescription className="capitalize">{kit.style} style</CardDescription>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-xs">Brand Colors</Label>
                    <div className="flex gap-2">
                      <div 
                        className="w-8 h-8 rounded border"
                        style={{ backgroundColor: kit.colors.primary }}
                        title="Primary"
                      />
                      <div 
                        className="w-8 h-8 rounded border"
                        style={{ backgroundColor: kit.colors.secondary }}
                        title="Secondary"
                      />
                      {kit.colors.accent.map((color, index) => (
                        <div 
                          key={index}
                          className="w-6 h-6 rounded border"
                          style={{ backgroundColor: color }}
                          title={`Accent ${index + 1}`}
                        />
                      ))}
                    </div>
                  </div>
                  
                  <div className="space-y-1">
                    <Label className="text-xs">Typography</Label>
                    <div className="text-sm">
                      <div style={{ fontFamily: kit.fonts.primary }}>{kit.fonts.primary}</div>
                      <div className="text-xs text-muted-foreground" style={{ fontFamily: kit.fonts.secondary }}>
                        {kit.fonts.secondary}
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-1">
                    <Label className="text-xs">Logo Variations</Label>
                    <div className="flex flex-wrap gap-1">
                      {kit.logo.variations.map((variation) => (
                        <Badge key={variation} variant="outline" className="text-xs">
                          {variation}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="custom" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="w-5 h-5" />
                Custom Watermark Designer
              </CardTitle>
              <CardDescription>
                Create a unique watermark with custom styling and animations
              </CardDescription>
            </CardHeader>
            
            <CardContent className="space-y-6">
              {/* Style Selection */}
              <div className="space-y-3">
                <Label>Watermark Style</Label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {watermarkStyles.map((style) => (
                    <Button
                      key={style.id}
                      variant={customConfig.style === style.id ? "default" : "outline"}
                      size="sm"
                      onClick={() => setCustomConfig(prev => ({ ...prev, style: style.id }))}
                      className="h-auto flex-col p-2"
                      data-testid={`style-${style.id}`}
                    >
                      <span className="font-medium text-xs">{style.name}</span>
                      <span className="text-xs text-muted-foreground">{style.description}</span>
                    </Button>
                  ))}
                </div>
              </div>

              {/* Position & Size */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Position</Label>
                  <Select
                    value={customConfig.position}
                    onValueChange={(value) => setCustomConfig(prev => ({ ...prev, position: value }))}
                    data-testid="position-select"
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {positions.map((pos) => (
                        <SelectItem key={pos.id} value={pos.id}>
                          {pos.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Size</Label>
                  <Select
                    value={customConfig.size}
                    onValueChange={(value) => setCustomConfig(prev => ({ ...prev, size: value }))}
                    data-testid="size-select"
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="small">Small</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="large">Large</SelectItem>
                      <SelectItem value="adaptive">Adaptive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Opacity */}
              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label>Opacity</Label>
                  <Badge variant="outline" className="text-xs">
                    {customConfig.opacity}%
                  </Badge>
                </div>
                <Slider
                  value={[customConfig.opacity || 80]}
                  onValueChange={(value) => setCustomConfig(prev => ({ ...prev, opacity: value[0] }))}
                  max={100}
                  step={5}
                  className="w-full"
                  data-testid="opacity-slider"
                />
              </div>

              {/* Animation */}
              <div className="space-y-2">
                <Label>Animation</Label>
                <Select
                  value={customConfig.animation}
                  onValueChange={(value) => setCustomConfig(prev => ({ ...prev, animation: value }))}
                  data-testid="animation-select"
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {animations.map((anim) => (
                      <SelectItem key={anim.id} value={anim.id}>
                        {anim.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Colors */}
              <div className="space-y-3">
                <Label>Colors</Label>
                <div className="grid grid-cols-3 gap-3">
                  {customConfig.colors?.map((color, index) => (
                    <div key={index} className="space-y-2">
                      <Label className="text-xs">Color {index + 1}</Label>
                      <Input
                        type="color"
                        value={color}
                        onChange={(e) => {
                          const newColors = [...(customConfig.colors || [])];
                          newColors[index] = e.target.value;
                          setCustomConfig(prev => ({ ...prev, colors: newColors }));
                        }}
                        className="w-full h-8"
                        data-testid={`custom-color-${index}`}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Generate Controls */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              className="flex-1"
              data-testid="preview-watermark"
            >
              <Eye className="w-4 h-4 mr-2" />
              Preview
            </Button>
            <Button 
              onClick={() => generateMutation.mutate()}
              disabled={!selectedWatermark && !customConfig.style}
              className="flex-1"
              data-testid="generate-watermark"
            >
              <Download className="w-4 h-4 mr-2" />
              Generate Watermark
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}