import { useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, FileText, Loader2, Check, AlertCircle } from 'lucide-react';
import { useDemoStore, UploadedFile } from '@/store/demoStore';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';

export const UploadZone = () => {
  const { 
    uploadedFiles, 
    addUploadedFile, 
    updateFileStatus, 
    watermarkConfig, 
    updateWatermarkConfig 
  } = useDemoStore();
  const [isDragOver, setIsDragOver] = useState(false);
  const { toast } = useToast();

  const handleFileUpload = useCallback(async (files: FileList) => {
    const formData = new FormData();
    const fileArray = Array.from(files);

    // Add files to store immediately with uploading status
    fileArray.forEach(file => {
      const uploadFile: UploadedFile = {
        id: Math.random().toString(36).substr(2, 9),
        name: file.name,
        size: file.size,
        type: file.type,
        status: 'uploading',
        progress: 0
      };
      addUploadedFile(uploadFile);
      formData.append('effects', file);
    });

    try {
      const response = await apiRequest('POST', '/api/effects/upload', formData);
      const data = await response.json();

      if (data.effects) {
        data.effects.forEach((effect: any, index: number) => {
          const fileId = fileArray[index] ? uploadedFiles.find(f => f.name === fileArray[index].name)?.id : null;
          if (fileId) {
            updateFileStatus(fileId, 'completed', effect.analysis);
          }
        });

        toast({
          title: "Upload Successful",
          description: `${data.effects.length} files uploaded and analyzed`,
        });
      }
    } catch (error) {
      console.error('Upload error:', error);
      
      fileArray.forEach(file => {
        const fileId = uploadedFiles.find(f => f.name === file.name)?.id;
        if (fileId) {
          updateFileStatus(fileId, 'error');
        }
      });

      toast({
        title: "Upload Failed",
        description: "There was an error uploading your files",
        variant: "destructive",
      });
    }
  }, [addUploadedFile, updateFileStatus, uploadedFiles, toast]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileUpload(files);
    }
  }, [handleFileUpload]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileUpload(files);
    }
  }, [handleFileUpload]);

  const getStatusIcon = (status: UploadedFile['status']) => {
    switch (status) {
      case 'uploading':
      case 'analyzing':
        return <Loader2 className="w-4 h-4 animate-spin text-primary" />;
      case 'completed':
        return <Check className="w-4 h-4 text-green-400" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-400" />;
      default:
        return <FileText className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getStatusBadge = (status: UploadedFile['status']) => {
    const badges = {
      uploading: "bg-blue-500/20 text-blue-400",
      analyzing: "bg-yellow-500/20 text-yellow-400", 
      completed: "bg-green-500/20 text-green-400",
      error: "bg-red-500/20 text-red-400"
    };
    
    const text = {
      uploading: "Uploading",
      analyzing: "Analyzing",
      completed: "Analyzed", 
      error: "Error"
    };

    return (
      <span className={`px-2 py-1 text-xs rounded-full ${badges[status]}`}>
        {getStatusIcon(status)}
        <span className="ml-1">{text[status]}</span>
      </span>
    );
  };

  return (
    <div className="space-y-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-hologram mb-4">Quantum Upload Zone</h2>
        <p className="text-white/70 text-lg">Transform your JavaScript effects into professional Envato-ready demo packs</p>
      </div>

      {/* Upload Zone */}
      <motion.div
        className={`upload-zone border-2 border-dashed rounded-2xl p-12 text-center relative overflow-hidden transition-all duration-300 ${
          isDragOver 
            ? 'border-primary/70 bg-primary/10 scale-105' 
            : 'border-primary/50 hover:border-primary/70'
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
        whileHover={{ scale: 1.02 }}
        data-testid="upload-zone"
      >
        <div className="relative z-10">
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="text-6xl mb-6"
          >
            ✨
          </motion.div>
          
          <h3 className="text-2xl font-bold mb-4">Drag & Drop Your Effects</h3>
          <p className="text-white/60 mb-6">Supports JavaScript, CSS, JSON configuration files</p>
          
          <motion.label
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="inline-block px-8 py-4 bg-gradient-to-r from-primary to-secondary rounded-xl font-medium cursor-pointer shadow-lg"
            data-testid="browse-files-button"
          >
            <Upload className="w-5 h-5 inline mr-2" />
            Browse Files
            <input
              type="file"
              multiple
              accept=".js,.css,.json,.zip,.html"
              onChange={handleFileInput}
              className="hidden"
            />
          </motion.label>
          
          <div className="mt-6 text-sm text-white/50">
            Maximum file size: 50MB • Formats: .js, .css, .json, .zip
          </div>
        </div>
      </motion.div>

      {/* File List and Watermark Config */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Uploaded Files */}
        <div>
          <h3 className="text-xl font-bold mb-4 text-primary">
            <FileText className="w-5 h-5 inline mr-2" />
            Uploaded Effects
          </h3>
          
          <div className="space-y-3 max-h-96 overflow-y-auto" data-testid="uploaded-files-list">
            {uploadedFiles.length === 0 ? (
              <div className="glass-morphism bg-white/5 p-6 rounded-xl border border-white/10 text-center">
                <p className="text-white/60">No files uploaded yet</p>
              </div>
            ) : (
              uploadedFiles.map((file) => (
                <motion.div
                  key={file.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="glass-morphism bg-white/5 p-4 rounded-xl border border-white/10 hover:border-primary/50 transition-colors"
                  data-testid={`uploaded-file-${file.id}`}
                >
                  <div className="flex items-center">
                    <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center mr-4">
                      <FileText className="w-6 h-6 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium">{file.name}</h4>
                      <p className="text-sm text-white/60">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                      <div className="mt-2">
                        {getStatusBadge(file.status)}
                      </div>
                      {file.analysis && (
                        <div className="mt-2">
                          <span className="text-xs text-primary">
                            Type: {file.analysis.type} • Complexity: {file.analysis.complexity}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>

        {/* Watermark Configuration */}
        <div>
          <h3 className="text-xl font-bold mb-4 text-secondary">
            <span className="text-2xl mr-2">🎨</span>
            Studio Signature
          </h3>
          
          <div className="glass-morphism bg-white/5 p-6 rounded-xl border border-white/10">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">Studio Name</label>
                <input
                  type="text"
                  value={watermarkConfig.text}
                  onChange={(e) => updateWatermarkConfig({ text: e.target.value })}
                  className="w-full p-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:border-primary focus:outline-none transition-colors"
                  data-testid="studio-name-input"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">Watermark Style</label>
                <select
                  value={watermarkConfig.style}
                  onChange={(e) => updateWatermarkConfig({ style: e.target.value as any })}
                  className="w-full p-3 bg-white/10 border border-white/20 rounded-lg text-white focus:border-primary focus:outline-none transition-colors"
                  data-testid="watermark-style-select"
                >
                  <option value="quantum">Quantum Glow</option>
                  <option value="neon">Neon Studio</option>
                  <option value="glass">Glass Elegance</option>
                  <option value="minimal">Minimal Pro</option>
                  <option value="corporate">Corporate Clean</option>
                  <option value="artistic">Artistic Brush</option>
                </select>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-white/70 mb-2">Position</label>
                  <select
                    value={watermarkConfig.position}
                    onChange={(e) => updateWatermarkConfig({ position: e.target.value as any })}
                    className="w-full p-3 bg-white/10 border border-white/20 rounded-lg text-white focus:border-primary focus:outline-none transition-colors"
                    data-testid="watermark-position-select"
                  >
                    <option value="bottom-right">Bottom Right</option>
                    <option value="bottom-left">Bottom Left</option>
                    <option value="top-right">Top Right</option>
                    <option value="top-left">Top Left</option>
                    <option value="center">Center</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-white/70 mb-2">Opacity</label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={watermarkConfig.opacity}
                    onChange={(e) => updateWatermarkConfig({ opacity: parseFloat(e.target.value) })}
                    className="w-full"
                    data-testid="watermark-opacity-slider"
                  />
                  <div className="text-center text-sm text-primary mt-1">
                    {Math.round(watermarkConfig.opacity * 100)}%
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
