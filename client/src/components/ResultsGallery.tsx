import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Download, Eye, Share2, Search, Filter, MoreHorizontal, Package, Archive, Trash2 } from 'lucide-react';
import { useDemoStore } from '@/store/demoStore';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';

interface DemoPack {
  id: string;
  effectId: string;
  packPath: string;
  size: number;
  downloads: number;
  createdAt: string;
  effect?: {
    name: string;
    type: string;
    analysis?: {
      features: string[];
    };
  };
}

export const ResultsGallery = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('latest');
  const [selectedPacks, setSelectedPacks] = useState<string[]>([]);

  // Fetch demo packs
  const { data: demoPacks = [], isLoading } = useQuery({
    queryKey: ['/api/packs'],
    refetchInterval: 10000, // Refresh every 10 seconds
  });

  // Download pack mutation
  const downloadMutation = useMutation({
    mutationFn: async (packId: string) => {
      const response = await fetch(`/api/packs/${packId}/download`);
      if (!response.ok) throw new Error('Download failed');
      
      // Handle file download
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `demo-pack-${packId}.zip`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      return { success: true };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/packs'] });
      toast({
        title: "Download Started",
        description: "Your demo pack is downloading",
      });
    },
    onError: () => {
      toast({
        title: "Download Failed",
        description: "There was an error downloading the pack",
        variant: "destructive",
      });
    }
  });

  const filteredPacks = demoPacks.filter((pack: DemoPack) => {
    const matchesSearch = pack.effect?.name?.toLowerCase().includes(searchQuery.toLowerCase()) || false;
    const matchesCategory = selectedCategory === 'all' || pack.effect?.type === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const sortedPacks = [...filteredPacks].sort((a: DemoPack, b: DemoPack) => {
    switch (sortBy) {
      case 'latest':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case 'downloads':
        return b.downloads - a.downloads;
      case 'size':
        return b.size - a.size;
      case 'name':
        return (a.effect?.name || '').localeCompare(b.effect?.name || '');
      default:
        return 0;
    }
  });

  const handlePackSelect = (packId: string) => {
    setSelectedPacks(prev => 
      prev.includes(packId)
        ? prev.filter(id => id !== packId)
        : [...prev, packId]
    );
  };

  const handleBulkDownload = () => {
    if (selectedPacks.length === 0) {
      toast({
        title: "No Packs Selected",
        description: "Please select packs to download",
        variant: "destructive",
      });
      return;
    }

    selectedPacks.forEach(packId => {
      downloadMutation.mutate(packId);
    });
    setSelectedPacks([]);
  };

  const getEffectIcon = (type: string) => {
    switch (type) {
      case 'particle':
        return '✨';
      case '3d':
        return '🎯';
      case 'ui':
        return '🎨';
      case 'transition':
        return '🌊';
      default:
        return '📁';
    }
  };

  const getStatusBadge = (pack: DemoPack) => {
    const isRecent = new Date(pack.createdAt).getTime() > Date.now() - 24 * 60 * 60 * 1000;
    
    return (
      <div className="flex items-center space-x-2">
        <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded-full">
          <span className="w-1 h-1 bg-green-400 rounded-full inline-block mr-1"></span>
          Complete
        </span>
        {isRecent && (
          <span className="px-2 py-1 bg-blue-500/20 text-blue-400 text-xs rounded-full">
            New
          </span>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-hologram mb-4">Demo Gallery</h2>
        <p className="text-white/70 text-lg">Your generated demo packs ready for Envato submission</p>
      </div>

      {/* Search and Filters */}
      <div className="mb-8 flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/50 w-4 h-4" />
          <input
            type="text"
            placeholder="Search demo packs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full p-3 pl-10 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:border-primary focus:outline-none transition-colors"
            data-testid="search-input"
          />
        </div>
        
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="p-3 bg-white/10 border border-white/20 rounded-lg text-white focus:border-primary focus:outline-none transition-colors"
          data-testid="category-filter"
        >
          <option value="all">All Categories</option>
          <option value="particle">Particle Effects</option>
          <option value="ui">UI Transitions</option>
          <option value="3d">3D Effects</option>
          <option value="transition">Animations</option>
        </select>
        
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="p-3 bg-white/10 border border-white/20 rounded-lg text-white focus:border-primary focus:outline-none transition-colors"
          data-testid="sort-filter"
        >
          <option value="latest">Latest First</option>
          <option value="downloads">Most Downloaded</option>
          <option value="size">Largest First</option>
          <option value="name">A-Z</option>
        </select>
      </div>

      {/* Demo Pack Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="demo-pack-grid">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="glass-morphism bg-white/5 rounded-xl border border-white/10 overflow-hidden">
              <div className="aspect-video bg-white/10 animate-pulse" />
              <div className="p-4 space-y-3">
                <div className="h-4 bg-white/10 rounded animate-pulse" />
                <div className="h-3 bg-white/10 rounded w-2/3 animate-pulse" />
                <div className="flex space-x-2">
                  <div className="h-8 bg-white/10 rounded flex-1 animate-pulse" />
                  <div className="h-8 bg-white/10 rounded w-8 animate-pulse" />
                </div>
              </div>
            </div>
          ))
        ) : sortedPacks.length === 0 ? (
          <div className="col-span-full glass-morphism bg-white/5 rounded-xl border border-white/10 p-12 text-center">
            <Package className="w-16 h-16 text-white/30 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white/70 mb-2">No Demo Packs Yet</h3>
            <p className="text-white/50">Complete some renders to see your demo packs here</p>
          </div>
        ) : (
          sortedPacks.map((pack: DemoPack) => (
            <motion.div
              key={pack.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -5 }}
              className={`glass-morphism bg-white/5 rounded-xl border overflow-hidden transition-all cursor-pointer ${
                selectedPacks.includes(pack.id)
                  ? 'border-primary/50 bg-primary/10'
                  : 'border-white/10 hover:border-primary/30'
              }`}
              onClick={() => handlePackSelect(pack.id)}
              data-testid={`demo-pack-${pack.id}`}
            >
              {/* Preview Area */}
              <div className="aspect-video bg-gradient-to-br from-primary/30 via-secondary/30 to-accent/30 relative overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-4xl animate-pulse-slow">
                    {getEffectIcon(pack.effect?.type || 'unknown')}
                  </div>
                </div>
                
                <div className="absolute top-3 left-3">
                  {getStatusBadge(pack)}
                </div>
                
                <div className="absolute top-3 right-3">
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    className="w-8 h-8 glass-morphism bg-black/50 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors"
                    onClick={(e) => {
                      e.stopPropagation();
                      // Preview functionality would go here
                    }}
                    data-testid={`preview-pack-${pack.id}`}
                  >
                    <Eye className="w-4 h-4" />
                  </motion.button>
                </div>
              </div>
              
              <div className="p-4">
                <h3 className="font-bold mb-2 truncate">{pack.effect?.name || 'Unnamed Effect'}</h3>
                <p className="text-sm text-white/60 mb-3 truncate">
                  {pack.effect?.analysis?.features?.join(', ') || 'Professional effect demo pack'}
                </p>
                
                <div className="flex items-center justify-between text-xs text-white/50 mb-4">
                  <span className="flex items-center">
                    <Package className="w-3 h-3 mr-1" />
                    {(pack.size / 1024 / 1024).toFixed(1)} MB
                  </span>
                  <span className="flex items-center">
                    <Download className="w-3 h-3 mr-1" />
                    {pack.downloads} downloads
                  </span>
                  <span>
                    {new Date(pack.createdAt).toLocaleDateString()}
                  </span>
                </div>
                
                <div className="flex space-x-2">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      downloadMutation.mutate(pack.id);
                    }}
                    disabled={downloadMutation.isPending}
                    className="flex-1 px-3 py-2 bg-gradient-to-r from-primary to-secondary rounded-lg text-sm font-medium hover:scale-105 transition-transform disabled:opacity-50"
                    data-testid={`download-pack-${pack.id}`}
                  >
                    <Download className="w-3 h-3 inline mr-1" />
                    Download
                  </motion.button>
                  
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={(e) => {
                      e.stopPropagation();
                    }}
                    className="px-3 py-2 bg-white/10 rounded-lg text-sm hover:bg-white/20 transition-colors"
                    data-testid={`share-pack-${pack.id}`}
                  >
                    <Share2 className="w-3 h-3" />
                  </motion.button>
                  
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={(e) => {
                      e.stopPropagation();
                    }}
                    className="px-3 py-2 bg-white/10 rounded-lg text-sm hover:bg-white/20 transition-colors"
                    data-testid={`options-pack-${pack.id}`}
                  >
                    <MoreHorizontal className="w-3 h-3" />
                  </motion.button>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Bulk Actions */}
      {sortedPacks.length > 0 && (
        <div className="glass-morphism bg-white/5 p-6 rounded-xl border border-white/10">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-primary mb-1">Bulk Operations</h3>
              <p className="text-sm text-white/60">
                {selectedPacks.length > 0 
                  ? `${selectedPacks.length} pack${selectedPacks.length > 1 ? 's' : ''} selected`
                  : 'Select packs to perform bulk operations'
                }
              </p>
            </div>
            
            <div className="flex space-x-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleBulkDownload}
                disabled={selectedPacks.length === 0 || downloadMutation.isPending}
                className="px-4 py-2 bg-gradient-to-r from-primary to-secondary rounded-lg font-medium hover:scale-105 transition-transform disabled:opacity-50"
                data-testid="bulk-download-button"
              >
                <Download className="w-4 h-4 inline mr-2" />
                Download Selected
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                disabled={selectedPacks.length === 0}
                className="px-4 py-2 bg-gradient-to-r from-secondary to-accent rounded-lg font-medium hover:scale-105 transition-transform disabled:opacity-50"
                data-testid="create-bundle-button"
              >
                <Archive className="w-4 h-4 inline mr-2" />
                Create Bundle
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-4 py-2 bg-white/10 rounded-lg font-medium hover:bg-white/20 transition-colors"
                data-testid="cleanup-button"
              >
                <Trash2 className="w-4 h-4 inline mr-2" />
                Cleanup
              </motion.button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
