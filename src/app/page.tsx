
'use client';

import type { ReactFlowInstance } from '@xyflow/react';
import { ReactFlowProvider } from '@xyflow/react';
import { useState, useMemo, useEffect } from 'react';
import AppHeader from '@/components/header';
import InputSection from '@/components/mind-map/input-section';
import MindMapCanvas from '@/components/mind-map/mind-map-canvas';
import Toolbar from '@/components/mind-map/toolbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  SidebarProvider,
  Sidebar,
  SidebarContent,
  useSidebar,
} from '@/components/ui/sidebar';
import CustomNode from '@/components/mind-map/custom-node';
import { exportAsImage, exportAsPdf } from '@/lib/mindmap-export';
import { BrainCircuit, Palette, Share2, Sparkles } from 'lucide-react';
import { useStore } from '@/lib/store';
import { useToast } from '@/hooks/use-toast';

function Home() {
  const { 
    nodes, 
    isLoading,
    backgroundColor,
    generateMap
  } = useStore();
  const { toast } = useToast();
  const { setOpen } = useSidebar();

  const [reactFlowInstance, setReactFlowInstance] = useState<ReactFlowInstance | null>(null);

  const nodeTypes = useMemo(() => ({
    custom: CustomNode,
  }), []);

  const handleGenerateMap = async (data: { input: string; inputType: 'topic' | 'text' }) => {
    setOpen(false);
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

  return (
    <div className="flex flex-col h-screen w-screen bg-background text-foreground">
       <AppHeader
        isMapEmpty={nodes.length === 0}
        onExportImage={() => exportAsImage(reactFlowInstance, backgroundColor)}
        onExportPdf={() => exportAsPdf(reactFlowInstance, backgroundColor)}
      />
      <main className="flex flex-1 overflow-hidden">
        <Sidebar side="right" className="border-l" collapsible="offcanvas">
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
                  minZoom={0.1}
                />
              )}
               {nodes.length > 0 && !isLoading && (
                <Toolbar 
                    reactFlowInstance={reactFlowInstance}
                />
               )}
            </ReactFlowProvider>
            {nodes.length === 0 && !isLoading && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none p-4">
                <div className="relative w-full h-full flex items-center justify-center">
                    
                    {/* Sticky Notes */}
                    <Card className="absolute top-[15%] left-[10%] max-w-[200px] bg-yellow-200/90 text-yellow-900 shadow-xl transform -rotate-12 transition-all duration-300 hover:scale-110 hover:rotate-[-5deg] hover:z-20 z-10">
                        <CardHeader className="items-center pb-2">
                            <div className="p-2 bg-yellow-400/20 rounded-full mb-2">
                                <Sparkles className="w-5 h-5 text-yellow-700"/>
                            </div>
                            <CardTitle className="font-headline text-base">إنشاء ذكي</CardTitle>
                        </CardHeader>
                        <CardContent className="text-center text-xs px-3 pb-3">
                            <p>
                                فقط اكتب فكرتك أو الصق نصًا، وسيقوم الذكاء الاصطناعي بتحليلها وتنظيمها في خريطة ذهنية متكاملة.
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="absolute top-[15%] right-[10%] max-w-[200px] bg-blue-200/90 text-blue-900 shadow-xl transform rotate-12 transition-all duration-300 hover:scale-110 hover:rotate-[5deg] hover:z-20 z-10">
                        <CardHeader className="items-center pb-2">
                             <div className="p-2 bg-blue-400/20 rounded-full mb-2">
                                <Palette className="w-5 h-5 text-blue-700"/>
                            </div>
                            <CardTitle className="font-headline text-base">تخصيص إبداعي</CardTitle>
                        </CardHeader>
                        <CardContent className="text-center text-xs px-3 pb-3">
                            <p>
                                تحكم كامل في شكل ومظهر خريطتك. غير الألوان، الأشكال، وأنماط الاتصال لتناسب رؤيتك.
                            </p>
                        </CardContent>
                    </Card>
                    
                    <Card className="absolute bottom-[20%] right-[15%] max-w-[200px] bg-green-200/90 text-green-900 shadow-xl transform rotate-6 transition-all duration-300 hover:scale-110 hover:rotate-0 hover:z-20 z-10">
                        <CardHeader className="items-center pb-2">
                             <div className="p-2 bg-green-400/20 rounded-full mb-2">
                                <Share2 className="w-5 h-5 text-green-700"/>
                            </div>
                            <CardTitle className="font-headline text-base">تصدير ومشاركة</CardTitle>
                        </CardHeader>
                        <CardContent className="text-center text-xs px-3 pb-3">
                            <p>
                                صدر خريطتك الذهنية كصورة PNG أو ملف PDF عالي الجودة بضغطة زر لمشاركتها مع فريقك.
                            </p>
                        </CardContent>
                    </Card>

                    {/* Main Welcome Message */}
                    <div className="text-center max-w-2xl mx-auto z-0">
                        <BrainCircuit className="w-24 h-24 text-primary/30 mx-auto mb-4" />
                        <h1 className="text-4xl md:text-5xl font-bold font-headline mb-4 text-primary">
                            حوّل أفكارك إلى خرائط ذهنية مذهلة
                        </h1>
                        <p className="text-lg md:text-xl text-muted-foreground">
                            ابدأ بكتابة موضوع أو نص في الشريط الجانبي ودع الذكاء الاصطناعي يبدع لك.
                        </p>
                    </div>
                </div>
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
