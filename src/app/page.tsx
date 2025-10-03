
'use client';

import type { ReactFlowInstance } from '@xyflow/react';
import { ReactFlowProvider } from '@xyflow/react';
import { useState, useMemo } from 'react';
import AppHeader from '@/components/header';
import InputSection from '@/components/mind-map/input-section';
import MindMapCanvas from '@/components/mind-map/mind-map-canvas';
import Toolbar from '@/components/mind-map/toolbar';
import { Card, CardContent } from '@/components/ui/card';
import {
  SidebarProvider,
  Sidebar,
  SidebarContent,
} from '@/components/ui/sidebar';
import CustomNode from '@/components/mind-map/custom-node';
import { exportAsImage, exportAsPdf } from '@/lib/mindmap-export';
import { BrainCircuit } from 'lucide-react';
import { useStore } from '@/lib/store';
import { useToast } from '@/hooks/use-toast';

function Home() {
  const { 
    nodes, 
    isLoading,
    isLocked, 
    backgroundColor,
    toggleLock,
    setBackgroundColor,
    generateMap
  } = useStore();
  const { toast } = useToast();

  const [reactFlowInstance, setReactFlowInstance] = useState<ReactFlowInstance | null>(null);
  const [isToolbarOpen, setToolbarOpen] = useState(false);

  const nodeTypes = useMemo(() => ({
    custom: CustomNode,
  }), []);

  const handleGenerateMap = async (data: { input: string; inputType: 'topic' | 'text' }) => {
    try {
      await generateMap(data);
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'حدث خطأ',
        description: error instanceof Error ? error.message : 'An unknown error occurred.',
      });
    }
  };
  
  const toggleToolbar = () => setToolbarOpen(prev => !prev);

  return (
    <div className="flex flex-col h-screen w-screen bg-background text-foreground">
       <AppHeader
        isToolbarOpen={isToolbarOpen}
        onToggleToolbar={toggleToolbar}
        onExportImage={() => exportAsImage(reactFlowInstance, backgroundColor)}
        onExportPdf={() => exportAsPdf(reactFlowInstance, backgroundColor)}
        isMapEmpty={nodes.length === 0}
      />
      <main className="flex flex-1 overflow-hidden">
        <Sidebar side="right" className="w-full max-w-sm border-l" collapsible="offcanvas">
            <SidebarContent className="p-4">
              <InputSection onGenerate={handleGenerateMap} isLoading={isLoading} />
            </SidebarContent>
        </Sidebar>

        <div className="flex-1 relative h-full">
            <ReactFlowProvider>
              {!isLoading && (
                <MindMapCanvas
                  onInit={setReactFlowInstance}
                  nodeTypes={nodeTypes}
                />
              )}
               {isToolbarOpen && (
                <Toolbar 
                    reactFlowInstance={reactFlowInstance} 
                    onClose={toggleToolbar}
                    onToggleLock={toggleLock}
                    isLocked={isLocked}
                    onBackgroundColorChange={setBackgroundColor}
                    backgroundColor={backgroundColor}
                />
               )}
            </ReactFlowProvider>
            {nodes.length === 0 && !isLoading && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <Card className="max-w-md text-center bg-background/80 backdrop-blur-sm">
                  <CardContent className="p-6">
                    <h2 className="text-2xl font-headline font-bold mb-2">مرحباً بك في Akl Map</h2>
                    <p className="text-muted-foreground">
                      حوّل أفكارك إلى خرائط ذهنية مذهلة. ابدأ بكتابة موضوع أو نص في الشريط الجانبي.
                    </p>
                  </CardContent>
                </Card>
              </div>
            )}
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none bg-background/50 backdrop-blur-sm">
                <div className="flex flex-col items-center gap-4">
                  <div className="relative w-24 h-24">
                      <BrainCircuit className="w-full h-full text-primary/20" />
                      <div className="absolute inset-0 overflow-hidden">
                          <div className="h-full w-full bg-primary animate-pulse" style={{ clipPath: 'inset(100% 0 0 0)', animation: 'fill-up 2s ease-in-out infinite' }}>
                             <BrainCircuit className="w-24 h-24 text-primary-foreground" />
                          </div>
                      </div>
                  </div>
                  <p className="font-headline text-lg">...الذكاء الاصطناعي يفكر</p>
                </div>
                 <style jsx>{`
                    @keyframes fill-up {
                      0% {
                        clip-path: inset(100% 0 0 0);
                      }
                      100% {
                        clip-path: inset(0 0 0 0);
                      }
                    }
                `}</style>
              </div>
            )}
          </div>
      </main>
    </div>
  );
}

const HomePageWrapper = () => (
    <SidebarProvider>
        <Home />
    </SidebarProvider>
);

export default HomePageWrapper;
