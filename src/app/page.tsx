
'use client';

import type { ReactFlowInstance } from '@xyflow/react';
import { ReactFlowProvider } from '@xyflow/react';
import { useState, useMemo } from 'react';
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
import { BrainCircuit, Download, Palette, WandSparkles } from 'lucide-react';
import { useStore } from '@/lib/store';
import { useToast } from '@/hooks/use-toast';

function Home() {
  const { 
    nodes, 
    isLoading,
    generateMap
  } = useStore();
  const { toast } = useToast();
  const { setOpen } = useSidebar();

  const [reactFlowInstance, setReactFlowInstance] = useState<ReactFlowInstance | null>(null);

  const nodeTypes = useMemo(() => ({
    custom: CustomNode,
  }), []);
  
  const handleExportImage = () => {
    if (reactFlowInstance) {
      exportAsImage(reactFlowInstance, useStore.getState().backgroundColor);
    }
  };

  const handleExportPdf = () => {
    if (reactFlowInstance) {
      exportAsPdf(reactFlowInstance, useStore.getState().backgroundColor);
    }
  };

  const handleGenerateMap = async (data: { input: string; inputType: 'topic' | 'text' }) => {
    try {
      await generateMap(data);
      setOpen(false); // Close sidebar on generation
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
    <div className="flex flex-col h-screen w-screen bg-background text-foreground dot-pattern">
       <AppHeader onExportImage={handleExportImage} onExportPdf={handleExportPdf} isMapEmpty={nodes.length === 0} />
      <main className="flex flex-1 overflow-hidden">
        <Sidebar side="right" className="border-l" collapsible="offcanvas">
            <SidebarContent className="p-4">
              <InputSection onGenerate={handleGenerateMap} isLoading={isLoading} />
            </SidebarContent>
        </Sidebar>

        <div className="flex-1 relative h-full">
            <ReactFlowProvider>
              {(nodes.length > 0 || isLoading) && (
                <MindMapCanvas
                  onInit={setReactFlowInstance}
                  nodeTypes={nodeTypes}
                />
              )}
               {nodes.length > 0 && !isLoading && (
                <Toolbar 
                    reactFlowInstance={reactFlowInstance}
                />
               )}
            </ReactFlowProvider>
            {nodes.length === 0 && !isLoading && (
              <div className="absolute inset-0 flex justify-center items-center p-4">
                  {/* Feature Cards */}
                  <Card className="absolute top-0 left-[2%] w-full max-w-[180px] bg-card/80 backdrop-blur-sm shadow-lg transform -rotate-3 transition-transform duration-300 hover:scale-105 hover:z-20 hover:-rotate-1">
                      <CardHeader className="items-center pb-2 px-4">
                          <div className="p-2 bg-yellow-100 dark:bg-yellow-900/50 rounded-full mb-1">
                              <WandSparkles className="w-5 h-5 text-yellow-600 dark:text-yellow-400"/>
                          </div>
                          <CardTitle className="font-headline text-base text-center">هيكلة ذكية فورية</CardTitle>
                      </CardHeader>
                      <CardContent className="text-center text-xs leading-relaxed px-3 pb-3 text-muted-foreground">
                          يقوم الذكاء الاصطناعي بتحليل فكرتك وتنظيمها تلقائيًا في هيكل منطقي ومتكامل.
                      </CardContent>
                  </Card>

                  <Card className="absolute top-0 right-[2%] w-full max-w-[180px] bg-card/80 backdrop-blur-sm shadow-lg transform rotate-2 transition-transform duration-300 hover:scale-105 hover:z-20 hover:rotate-0">
                      <CardHeader className="items-center pb-2 px-4">
                          <div className="p-2 bg-blue-100 dark:bg-blue-900/50 rounded-full mb-1">
                              <Palette className="w-5 h-5 text-blue-600 dark:text-blue-400"/>
                          </div>
                          <CardTitle className="font-headline text-base text-center">تحكم إبداعي كامل</CardTitle>
                      </CardHeader>
                      <CardContent className="text-center text-xs leading-relaxed px-3 pb-3 text-muted-foreground">
                            اسحب وأفلت العُقد، غيّر الألوان والأشكال، ونسّق الخطوط لتصميم خريطتك المثالية.
                      </CardContent>
                  </Card>
                  
                  <Card className="absolute bottom-[5%] left-[5%] w-full max-w-[180px] bg-card/80 backdrop-blur-sm shadow-lg transform rotate-3 transition-transform duration-300 hover:scale-105 hover:z-20 hover:rotate-1">
                      <CardHeader className="items-center pb-2 px-4">
                            <div className="p-2 bg-green-100 dark:bg-green-900/50 rounded-full mb-1">
                              <Download className="w-5 h-5 text-green-600 dark:text-green-400"/>
                          </div>
                          <CardTitle className="font-headline text-base text-center">تصدير بجودة احترافية</CardTitle>
                      </CardHeader>
                      <CardContent className="text-center text-xs leading-relaxed px-3 pb-3 text-muted-foreground">
                          حمّل عملك النهائي كصورة PNG واضحة أو ملف PDF جاهز للطباعة بجودة فائقة.
                      </CardContent>
                  </Card>


                  {/* Main Welcome Message & Input */}
                  <div className="pointer-events-auto text-center max-w-lg mx-auto z-10 w-full relative">
                      <h1 className="text-4xl md:text-5xl font-bold font-headline mb-4 text-primary">
                          حوّل أفكارك إلى خرائط ذهنية مذهلة
                      </h1>
                      <p className="text-lg text-muted-foreground mb-6 max-w-md mx-auto">
                          ابدأ بفكرة أو موضوع، أو الصق نصًا، ودع الذكاء الاصطناعي يبني لك خريطة ذهنية متكاملة في ثوانٍ.
                      </p>
                  </div>
              </div>
            )}
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none bg-background/50 backdrop-blur-sm z-30">
                <div className="flex flex-col items-center gap-4">
                  <BrainCircuit className="h-20 w-20 text-primary animate-pulse" />
                  <p className="font-headline text-lg">...الذكاء الاصطناعي يفكر</p>
                </div>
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
