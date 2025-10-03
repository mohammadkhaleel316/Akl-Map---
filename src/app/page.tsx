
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
import { Download, Palette, Sparkles, WandSparkles } from 'lucide-react';
import { useStore } from '@/lib/store';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';

function Home() {
  const { 
    nodes, 
    isLoading,
    generateMap
  } = useStore();
  const { toast } = useToast();
  const { open, setOpen } = useSidebar();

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
              <div className="absolute inset-0 flex items-center justify-center p-4">
                <div className="relative w-full max-w-5xl h-full flex items-center justify-center">
                    
                     {/* Feature Cards */}
                    <Card className="pointer-events-auto absolute top-[5%] left-[2%] w-full max-w-[220px] bg-card/80 backdrop-blur-sm shadow-lg transform -rotate-3 transition-transform duration-300 hover:scale-105 hover:z-20 hover:-rotate-1">
                        <CardHeader className="items-center pb-2">
                            <div className="p-2 bg-yellow-100 dark:bg-yellow-900/50 rounded-full mb-2">
                                <WandSparkles className="w-6 h-6 text-yellow-600 dark:text-yellow-400"/>
                            </div>
                            <CardTitle className="font-headline text-lg text-center">هيكلة ذكية فورية</CardTitle>
                        </CardHeader>
                        <CardContent className="text-center text-sm leading-relaxed px-4 pb-4 text-muted-foreground">
                            يقوم الذكاء الاصطناعي بتحليل فكرتك وتنظيمها تلقائيًا في هيكل منطقي ومتكامل.
                        </CardContent>
                    </Card>

                    <Card className="pointer-events-auto absolute top-[10%] right-[2%] w-full max-w-[220px] bg-card/80 backdrop-blur-sm shadow-lg transform rotate-2 transition-transform duration-300 hover:scale-105 hover:z-20 hover:rotate-0">
                        <CardHeader className="items-center pb-2">
                            <div className="p-2 bg-blue-100 dark:bg-blue-900/50 rounded-full mb-2">
                                <Palette className="w-6 h-6 text-blue-600 dark:text-blue-400"/>
                            </div>
                            <CardTitle className="font-headline text-lg text-center">تحكم إبداعي كامل</CardTitle>
                        </CardHeader>
                        <CardContent className="text-center text-sm leading-relaxed px-4 pb-4 text-muted-foreground">
                             اسحب وأفلت العُقد، غيّر الألوان والأشكال، ونسّق الخطوط لتصميم خريطتك المثالية.
                        </CardContent>
                    </Card>
                    
                    <Card className="pointer-events-auto absolute bottom-[5%] left-[5%] w-full max-w-[220px] bg-card/80 backdrop-blur-sm shadow-lg transform rotate-3 transition-transform duration-300 hover:scale-105 hover:z-20 hover:rotate-1">
                        <CardHeader className="items-center pb-2">
                             <div className="p-2 bg-green-100 dark:bg-green-900/50 rounded-full mb-2">
                                <Download className="w-6 h-6 text-green-600 dark:text-green-400"/>
                            </div>
                            <CardTitle className="font-headline text-lg text-center">تصدير بجودة احترافية</CardTitle>
                        </CardHeader>
                        <CardContent className="text-center text-sm leading-relaxed px-4 pb-4 text-muted-foreground">
                            حمّل عملك النهائي كصورة PNG واضحة أو ملف PDF جاهز للطباعة بجودة فائقة.
                        </CardContent>
                    </Card>


                    {/* Main Welcome Message & Input */}
                    <div className="pointer-events-auto text-center max-w-xl mx-auto z-10 w-full">
                        <h1 className="text-4xl md:text-5xl font-bold font-headline mb-4 text-primary">
                            حوّل أفكارك إلى خرائط ذهنية مذهلة
                        </h1>
                        <p className="text-lg text-muted-foreground mb-8 max-w-md mx-auto">
                            ابدأ بفكرة أو موضوع، أو الصق نصًا، ودع الذكاء الاصطناعي يبني لك خريطة ذهنية متكاملة في ثوانٍ.
                        </p>
                        <Button size="lg" className="font-bold" onClick={() => setOpen(true)}>
                            <Sparkles className="ml-2 h-5 w-5"/>
                            ابدأ الآن
                        </Button>
                    </div>
                </div>
              </div>
            )}
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none bg-background/50 backdrop-blur-sm z-30">
                <div className="flex flex-col items-center gap-4">
                  <div className="relative w-24 h-24">
                      <svg className="w-full h-full text-primary/20" fill="none" viewBox="0 0 101 89" xmlns="http://www.w3.org/2000/svg"><path d="M42.5 28.5C42.5 21.0441 48.5441 15 56 15C63.4559 15 69.5 21.0441 69.5 28.5M42.5 28.5C42.5 35.9559 36.4559 42 29 42C21.5441 42 15.5 35.9559 15.5 28.5C15.5 21.0441 21.5441 15 29 15C36.4559 15 42.5 21.0441 42.5 28.5ZM42.5 28.5H69.5M69.5 28.5C69.5 35.9559 75.5441 42 83 42C90.4559 42 96.5 35.9559 96.5 28.5C96.5 21.0441 90.4559 15 83 15C75.5441 15 69.5 21.0441 69.5 28.5ZM29 42V54.5M29 54.5H19.5L14.75 64M29 54.5H38.5L43.25 64M83 42V54.5M83 54-5H73.5L68.75 64M83 54.5H92.5L97.25 64M56 15C56 8.5 50.5 3 44 3C37.5 3 32 8.5 32 15C32 21.5 37.5 27 44 27C50.5 27 56 21.5 56 15ZM56 28.5V47M56 47C56 59 46 63 46 63M56 47C56 59 66 63 66 63M46 63V71M46 71L41.5 86.5M46 71L50.5 86.5M66 63V71M66 71L61.5 86.5M66 71L70.5 86.5" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>
                      <div className="absolute inset-0 overflow-hidden">
                          <div className="h-full w-full bg-primary animate-pulse" style={{ clipPath: 'inset(100% 0 0 0)', animation: 'fill-up 2s ease-in-out infinite' }}>
                             <svg className="w-full h-full text-primary-foreground" fill="none" viewBox="0 0 101 89" xmlns="http://www.w3.org/2000/svg"><path d="M42.5 28.5C42.5 21.0441 48.5441 15 56 15C63.4559 15 69.5 21.0441 69.5 28.5M42.5 28.5C42.5 35.9559 36.4559 42 29 42C21.5441 42 15.5 35.9559 15.5 28.5C15.5 21.0441 21.5441 15 29 15C36.4559 15 42.5 21.0441 42.5 28.5ZM42.5 28.5H69.5M69.5 28.5C69.5 35.9559 75.5441 42 83 42C90.4559 42 96.5 35.9559 96.5 28.5C96.5 21.0441 90.4559 15 83 15C75.5441 15 69.5 21.0441 69.5 28.5ZM29 42V54.5M29 54.5H19.5L14.75 64M29 54.5H38.5L43.25 64M83 42V54.5M83 54-5H73.5L68.75 64M83 54.5H92.5L97.25 64M56 15C56 8.5 50.5 3 44 3C37.5 3 32 8.5 32 15C32 21.5 37.5 27 44 27C50.5 27 56 21.5 56 15ZM56 28.5V47M56 47C56 59 46 63 46 63M56 47C56 59 66 63 66 63M46 63V71M46 71L41.5 86.5M46 71L50.5 86.5M66 63V71M66 71L61.5 86.5M66 71L70.5 86.5" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>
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
