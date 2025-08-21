import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { apiRequest } from '@/lib/queryClient';
import { toast } from '@/hooks/use-toast';
import { 
  Palette, 
  Eye, 
  Download, 
  Star, 
  Code, 
  Monitor, 
  Smartphone, 
  Tag,
  Sparkles,
  Play
} from 'lucide-react';

interface EnvatoTemplate {
  id: string;
  name: string;
  category: string;
  description: string;
  tags: string[];
  compatible: string[];
  preview: {
    duration: number;
    highlights: number[];
  };
  envato: {
    title: string;
    description: string;
    tags: string[];
    category: string;
    resolution: string[];
    compatibility: string[];
  };
}

interface TemplateCustomization {
  colors: string[];
  texts: Record<string, string>;
  speed: number;
}

export function EnvatoTemplates() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedTemplate, setSelectedTemplate] = useState<EnvatoTemplate | null>(null);
  const [customizations, setCustomizations] = useState<TemplateCustomization>({
    colors: ['#00FFFF', '#8B5CF6', '#FF1493'],
    texts: {
      title: 'Your Brand',
      subtitle: 'Professional Effects',
      button: 'Get Started'
    },
    speed: 1.0
  });

  const { data: templates, isLoading } = useQuery({
    queryKey: ['/api/templates', selectedCategory],
    queryFn: async () => {
      const url = selectedCategory === 'all' ? '/api/templates' : `/api/templates?category=${selectedCategory}`;
      const response = await apiRequest('GET', url);
      return response.json();
    }
  });

  const generateMutation = useMutation({
    mutationFn: async (templateId: string) => {
      const response = await apiRequest('POST', `/api/templates/${templateId}/generate`, {
        customizations
      });
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Template Generated!",
        description: "Your Envato-ready template is ready for download",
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

  const categories = [
    { id: 'all', name: 'All Templates', icon: '🎯' },
    { id: 'particle', name: 'Particle Effects', icon: '✨' },
    { id: '3d', name: '3D Graphics', icon: '🎮' },
    { id: 'ui', name: 'UI Elements', icon: '💎' },
    { id: 'transition', name: 'Transitions', icon: '🔄' },
    { id: 'logo', name: 'Logo Reveals', icon: '🏷️' },
    { id: 'presentation', name: 'Presentations', icon: '📊' }
  ];

  const handleColorChange = (index: number, color: string) => {
    const newColors = [...customizations.colors];
    newColors[index] = color;
    setCustomizations(prev => ({ ...prev, colors: newColors }));
  };

  const handleTextChange = (key: string, value: string) => {
    setCustomizations(prev => ({
      ...prev,
      texts: { ...prev.texts, [key]: value }
    }));
  };

  return (
    <div className="w-full space-y-6" data-testid="envato-templates">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-purple-500" />
            Envato Professional Templates
          </h2>
          <p className="text-muted-foreground">
            Cinema-quality templates ready for CodeCanyon & VideoHive submission
          </p>
        </div>
        <Badge variant="secondary" className="px-3 py-1">
          Marketplace Ready
        </Badge>
      </div>

      <Tabs defaultValue="browse" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="browse" data-testid="browse-tab">Browse Templates</TabsTrigger>
          <TabsTrigger value="customize" data-testid="customize-tab">Customize</TabsTrigger>
        </TabsList>

        <TabsContent value="browse" className="space-y-4">
          {/* Category Filter */}
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <Button
                key={category.id}
                variant={selectedCategory === category.id ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category.id)}
                className="text-xs"
                data-testid={`category-${category.id}`}
              >
                <span className="mr-1">{category.icon}</span>
                {category.name}
              </Button>
            ))}
          </div>

          {/* Templates Grid */}
          <ScrollArea className="h-[600px]">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {isLoading ? (
                [...Array(6)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <div className="h-48 bg-muted rounded-t-lg"></div>
                    <CardHeader>
                      <div className="h-4 bg-muted rounded w-3/4"></div>
                      <div className="h-3 bg-muted rounded w-1/2"></div>
                    </CardHeader>
                  </Card>
                ))
              ) : (
                templates?.map((template: EnvatoTemplate) => (
                  <Card 
                    key={template.id} 
                    className={`cursor-pointer transition-all hover:shadow-lg ${
                      selectedTemplate?.id === template.id ? 'ring-2 ring-primary' : ''
                    }`}
                    onClick={() => setSelectedTemplate(template)}
                    data-testid={`template-${template.id}`}
                  >
                    <div className="relative">
                      <div className="h-48 bg-gradient-to-br from-purple-500 via-blue-500 to-cyan-500 rounded-t-lg flex items-center justify-center">
                        <Play className="w-12 h-12 text-white opacity-80" />
                      </div>
                      <Badge className="absolute top-2 right-2 text-xs">
                        {template.category}
                      </Badge>
                    </div>
                    
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm">{template.name}</CardTitle>
                      <CardDescription className="text-xs line-clamp-2">
                        {template.description}
                      </CardDescription>
                    </CardHeader>
                    
                    <CardContent className="pt-0">
                      <div className="flex flex-wrap gap-1 mb-3">
                        {template.tags.slice(0, 3).map((tag) => (
                          <Badge key={tag} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                        {template.tags.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{template.tags.length - 3}
                          </Badge>
                        )}
                      </div>
                      
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Monitor className="w-3 h-3" />
                          {template.envato.resolution.join(', ')}
                        </div>
                        <div className="flex items-center gap-1">
                          <Star className="w-3 h-3 fill-current text-yellow-500" />
                          {template.preview.duration}s
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="customize" className="space-y-4">
          {selectedTemplate ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="w-5 h-5" />
                  Customize: {selectedTemplate.name}
                </CardTitle>
                <CardDescription>
                  Personalize colors, text, and animation settings for your brand
                </CardDescription>
              </CardHeader>
              
              <CardContent className="space-y-6">
                {/* Color Customization */}
                <div className="space-y-3">
                  <Label className="text-sm font-medium">Brand Colors</Label>
                  <div className="grid grid-cols-3 gap-3">
                    {customizations.colors.map((color, index) => (
                      <div key={index} className="space-y-2">
                        <Label className="text-xs">Color {index + 1}</Label>
                        <div className="flex gap-2">
                          <Input
                            type="color"
                            value={color}
                            onChange={(e) => handleColorChange(index, e.target.value)}
                            className="w-12 h-8 p-1 border rounded"
                            data-testid={`color-${index}`}
                          />
                          <Input
                            type="text"
                            value={color}
                            onChange={(e) => handleColorChange(index, e.target.value)}
                            className="flex-1 text-xs font-mono"
                            placeholder="#000000"
                            data-testid={`color-input-${index}`}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Text Customization */}
                <div className="space-y-3">
                  <Label className="text-sm font-medium">Custom Text</Label>
                  <div className="grid grid-cols-1 gap-3">
                    {Object.entries(customizations.texts).map(([key, value]) => (
                      <div key={key} className="space-y-1">
                        <Label className="text-xs capitalize">{key.replace('_', ' ')}</Label>
                        <Input
                          type="text"
                          value={value}
                          onChange={(e) => handleTextChange(key, e.target.value)}
                          placeholder={`Enter ${key}...`}
                          data-testid={`text-${key}`}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Animation Speed */}
                <div className="space-y-3">
                  <Label className="text-sm font-medium">Animation Speed</Label>
                  <div className="flex items-center gap-3">
                    <span className="text-xs">Slow</span>
                    <input
                      type="range"
                      min="0.5"
                      max="2"
                      step="0.1"
                      value={customizations.speed}
                      onChange={(e) => setCustomizations(prev => ({ 
                        ...prev, 
                        speed: parseFloat(e.target.value) 
                      }))}
                      className="flex-1"
                      data-testid="speed-slider"
                    />
                    <span className="text-xs">Fast</span>
                    <Badge variant="outline" className="text-xs min-w-[40px] text-center">
                      {customizations.speed}×
                    </Badge>
                  </div>
                </div>

                {/* Preview & Generate */}
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      className="flex-1"
                      data-testid="preview-template"
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      Preview Changes
                    </Button>
                    <Button 
                      onClick={() => generateMutation.mutate(selectedTemplate.id)}
                      disabled={generateMutation.isPending}
                      className="flex-1"
                      data-testid="generate-template"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      {generateMutation.isPending ? 'Generating...' : 'Generate Template'}
                    </Button>
                  </div>
                </div>

                {/* Template Info */}
                <div className="p-4 bg-muted rounded-lg space-y-2">
                  <h4 className="font-medium text-sm">Envato Marketplace Info</h4>
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <span className="text-muted-foreground">Category:</span>
                      <p className="font-medium">{selectedTemplate.envato.category}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Compatibility:</span>
                      <p className="font-medium">{selectedTemplate.envato.compatibility.join(', ')}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {selectedTemplate.envato.tags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        <Tag className="w-3 h-3 mr-1" />
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="h-96 flex items-center justify-center">
              <div className="text-center space-y-2">
                <Code className="w-12 h-12 mx-auto text-muted-foreground" />
                <h3 className="font-medium">Select a Template</h3>
                <p className="text-sm text-muted-foreground">
                  Choose a template from the browse tab to customize
                </p>
              </div>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}