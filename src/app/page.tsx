
'use client';

import type { Edge, Node, ReactFlowInstance } from '@xyflow/react';
import { useState } from 'react';
import { generateMindMapFromInput } from '@/ai/flows/generate-mind-map-from-input';
import AppHeader from '@/components/header';
import InputSection from '@/components/mind-map/input-section';
import MindMapCanvas from '@/components/mind-map/mind-map-canvas';
import Toolbar from '@/components/mind-map/toolbar';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent } from '@/components/ui/card';
import {
  SidebarProvider,
  Sidebar,
  SidebarInset,
  SidebarContent,
  SidebarHeader,
  SidebarRail,
  useSidebar,
} from '@/components/ui/sidebar';
import { Controls, ReactFlowProvider } from '@xyflow/react';
import { Button } from '@/components/ui/button';
import { PanelRight } from 'lucide-react';

// A simple grid layout function as a fallback if the AI doesn't provide positions
const getLayoutedNodes = (nodes: Node[], edges: Edge[]): { nodes: Node[], edges: Edge[] } => {
  if (nodes.every(node => node.position)) {
    return { nodes, edges };
  }

  const nodeWidth = 180;
  const nodeHeight = 50;
  const nodesWithPositions = nodes.map((node, i) => ({
    ...node,
    position: {
      x: (i % 5) * (nodeWidth + 60),
      y: Math.floor(i / 5) * (nodeHeight + 60)
    },
  }));

  return { nodes: nodesWithPositions, edges };
};

const SidebarToggle = () => {
    const { toggleSidebar, open } = useSidebar();
    if (open) return null;
    return (
        <Button 
            variant="ghost" 
            size="icon"
            className="absolute top-1/2 right-4 -translate-y-1/2 z-20"
            onClick={toggleSidebar}
        >
            <PanelRight />
        </Button>
    )
}

export default function Home() {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [reactFlowInstance, setReactFlowInstance] = useState<ReactFlowInstance | null>(null);
  const { toast } = useToast();

  const handleGenerateMap = async (data: { input: string; inputType: 'topic' | 'text' }) => {
    setIsLoading(true);
    setNodes([]);
    setEdges([]);

    try {
      const result = await generateMindMapFromInput(data);
      if (result.nodes && result.edges) {
        const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedNodes(result.nodes, result.edges);
        setNodes(layoutedNodes);
        setEdges(layoutedEdges.map(edge => ({ ...edge, animated: true })));
      } else {
        throw new Error('لم يتمكن الذكاء الاصطناعي من إنشاء الخريطة. حاول مرة أخرى.');
      }
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'حدث خطأ',
        description: error instanceof Error ? error.message : 'An unknown error occurred.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SidebarProvider>
      <div className="flex flex-col h-screen w-screen bg-background text-foreground">
        <AppHeader />
        <main className="flex flex-1 overflow-hidden">
          <Sidebar side="right" className="w-full max-w-sm border-l" collapsible="icon">
            <SidebarRail />
            <SidebarContent className="p-4">
              <InputSection onGenerate={handleGenerateMap} isLoading={isLoading} />
            </SidebarContent>
          </Sidebar>
          <SidebarInset>
            <div className="flex-1 relative h-full">
              <ReactFlowProvider>
                <MindMapCanvas
                  nodes={nodes}
                  edges={edges}
                  onNodesChange={(changes) => setNodes(nds => {
                    let newNodes = [...nds];
                    changes.forEach(change => {
                      if (change.type === 'position' && change.position) {
                        const node = newNodes.find(n => n.id === change.id);
                        if (node) {
                          node.position = change.position;
                          node.positionAbsolute = { x: change.position.x, y: change.position.y };
                        }
                      } else if (change.type === 'dimensions') {
                        const node = newNodes.find(n => n.id === change.id);
                        if (node && change.dimensions) {
                          node.width = change.dimensions.width;
                          node.height = change.dimensions.height;
                        }
                      } else if (change.type === 'select') {
                        const node = newNodes.find(n => n.id === change.id);
                        if (node) {
                          node.selected = change.selected;
                        }
                      }
                    });
                    return newNodes;
                  })}
                  onEdgesChange={(changes) => setEdges(eds => {
                    let newEdges = [...eds];
                     changes.forEach(change => {
                      if (change.type === 'select') {
                        const edge = newEdges.find(e => e.id === change.id);
                        if (edge) {
                          edge.selected = change.selected;
                        }
                      }
                    });
                    return newEdges;
                  })}
                  onInit={setReactFlowInstance}
                />
                <Controls className="absolute top-4 left-4 z-10" />
              </ReactFlowProvider>
              {nodes.length > 0 && <SidebarToggle />}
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
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none bg-background/50">
                  <div className="flex flex-col items-center gap-4">
                    <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                    <p className="font-headline text-lg">...الذكاء الاصطناعي يفكر</p>
                  </div>
                </div>
              )}
              <Toolbar reactFlowInstance={reactFlowInstance} />
            </div>
          </SidebarInset>
        </main>
      </div>
    </SidebarProvider>
  );
}
