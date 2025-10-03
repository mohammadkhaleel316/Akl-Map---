
'use client';

import type { Edge, Node, OnEdgesChange, OnNodesChange, ReactFlowInstance, EdgeChange } from '@xyflow/react';
import { applyEdgeChanges, applyNodeChanges, ReactFlowProvider } from '@xyflow/react';
import { useCallback, useState, useMemo } from 'react';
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
  SidebarContent,
} from '@/components/ui/sidebar';
import CustomNode from '@/components/mind-map/custom-node';
import { exportAsImage, exportAsPdf } from '@/lib/mindmap-export';
import { BrainCircuit } from 'lucide-react';


const getLayoutedNodes = (nodes: Node[], edges: Edge[]): { nodes: Node[], edges: Edge[] } => {
  if (nodes.length === 0) return { nodes: [], edges: [] };

  const nodeMap = new Map(nodes.map(n => [n.id, { ...n, data: { ...n.data }, children: [] as string[] }]));
  const parentMap = new Map<string, string>();

  edges.forEach(edge => {
    parentMap.set(edge.target, edge.source);
    const sourceNode = nodeMap.get(edge.source);
    if (sourceNode) {
      sourceNode.children.push(edge.target);
    }
  });

  const roots = nodes.filter(n => !parentMap.has(n.id));

  const layoutedNodes: Node[] = [];
  const processedNodes = new Set<string>();

  const layout = (nodeId: string, x: number, y: number, level = 0) => {
    const node = nodeMap.get(nodeId);
    if (!node || processedNodes.has(nodeId)) return;

    processedNodes.add(nodeId);
    layoutedNodes.push({ ...node, position: { x, y } });

    const children = node.children || [];
    const totalChildren = children.length;
    
    const ySpacing = 120;
    const xOffset = x + 250;
    const yStart = y - ((totalChildren - 1) * ySpacing) / 2;

    children.forEach((childId, index) => {
        const childY = yStart + (index * ySpacing);
        layout(childId, xOffset, childY, level + 1);
    });
  };

  roots.forEach((rootNode, index) => {
    layout(rootNode.id, 0, index * 400); 
  });
  
  nodes.forEach(node => {
      if (!processedNodes.has(node.id)) {
           layoutedNodes.push({
              ...node,
              position: { x: Math.random() * 400 - 200, y: Math.random() * 400 - 200 },
          });
      }
  });

  return { nodes: layoutedNodes, edges };
};


function Home() {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [reactFlowInstance, setReactFlowInstance] = useState<ReactFlowInstance | null>(null);
  const [isToolbarOpen, setToolbarOpen] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [backgroundColor, setBackgroundColor] = useState<string>('#f0f8ff');


  const { toast } = useToast();

  const onNodesChange: OnNodesChange = useCallback(
    (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
    [setNodes]
  );
  
  const onEdgesChange: OnEdgesChange = useCallback(
    (changes: EdgeChange[]) => {
      if(isLocked) return;
      setEdges((eds) => applyEdgeChanges(changes, eds))
    },
    [isLocked, setEdges]
  );

  const updateNodeLabel = useCallback((nodeId: string, label: string) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === nodeId) {
          return { ...node, data: { ...node.data, label } };
        }
        return node;
      })
    );
  }, []);

  const updateNodeColor = useCallback((nodeId: string, color: string) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === nodeId) {
          return { ...node, data: { ...node.data, color } };
        }
        return node;
      })
    );
  }, []);
  
  const updateNodeSize = useCallback((nodeId: string, increment: number) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === nodeId) {
          const currentWidth = typeof node.style?.width === 'number' ? node.style.width : 180;
          const newWidth = Math.max(100, currentWidth + increment);
          // To keep the node centered, we adjust its position.
          const currentPosition = node.position || { x: 0, y: 0 };
          const newX = currentPosition.x - increment / 2;

          return { 
            ...node, 
            style: { ...node.style, width: newWidth },
            position: { x: newX, y: currentPosition.y }
          };
        }
        return node;
      })
    );
  }, []);
  
  const deleteNode = useCallback((nodeId: string) => {
    setNodes(nds => nds.filter(node => node.id !== nodeId));
    setEdges(eds => eds.filter(edge => edge.source !== nodeId && edge.target !== nodeId));
  }, []);

  const addNode = useCallback((parentNodeId: string) => {
    const parentNode = nodes.find(node => node.id === parentNodeId);
    if (!parentNode || !parentNode.position) return;
  
    const newNodeId = `${Date.now()}`;
    const newNode: Node = {
      id: newNodeId,
      type: 'custom',
      data: { 
        label: 'عقدة جديدة',
        color: parentNode.data.color,
      },
      style: { width: parentNode.style?.width || 180 },
      position: {
        x: parentNode.position.x,
        y: parentNode.position.y + 120, 
      },
    };
  
    const newEdge: Edge = {
      id: `e${parentNodeId}-${newNodeId}`,
      source: parentNodeId,
      target: newNodeId,
      animated: true,
    };
  
    setNodes(nds => [...nds, newNode]);
    setEdges(eds => [...eds, newEdge]);
  }, [nodes]);

  const nodeTypes = useMemo(() => ({
    custom: (props: any) => (
        <CustomNode
            {...props}
            data={{
                ...props.data,
                updateNodeLabel,
                addNode,
                deleteNode,
                updateNodeColor,
                updateNodeSize
            }}
        />
    ),
  }), [addNode, deleteNode, updateNodeLabel, updateNodeColor, updateNodeSize]);


  const handleGenerateMap = async (data: { input: string; inputType: 'topic' | 'text' }) => {
    setIsLoading(true);
    setNodes([]);
    setEdges([]);

    try {
      const result = await generateMindMapFromInput(data);
      if (result.nodes && result.edges) {
        const nodesWithDefaults = result.nodes.map(node => ({ 
            ...node, 
            type: 'custom', 
            style: { width: 180, minHeight: 50 },
            data: { ...node.data, color: '#ffffff' }
        }));
        const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedNodes(nodesWithDefaults, result.edges);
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
  
  const toggleToolbar = () => setToolbarOpen(prev => !prev);
  const onToggleLock = () => setIsLocked((prev) => !prev);
  const handleBackgroundColorChange = (color: string) => setBackgroundColor(color);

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
                  nodes={nodes}
                  edges={edges}
                  onNodesChange={onNodesChange}
                  onEdgesChange={onEdgesChange}
                  onInit={setReactFlowInstance}
                  isLocked={isLocked}
                  nodeTypes={nodeTypes}
                  backgroundColor={backgroundColor}
                />
              )}
               {isToolbarOpen && (
                <Toolbar 
                    reactFlowInstance={reactFlowInstance} 
                    onClose={toggleToolbar}
                    onToggleLock={onToggleLock}
                    isLocked={isLocked}
                    onBackgroundColorChange={handleBackgroundColorChange}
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

    