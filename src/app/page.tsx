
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

const getLayoutedNodes = (nodes: Node[], edges: Edge[]): { nodes: Node[], edges: Edge[] } => {
  if (nodes.length === 0) return { nodes: [], edges: [] };

  const nodeMap = new Map(nodes.map(n => [n.id, n]));
  const childrenMap = new Map<string, string[]>();
  const parentMap = new Map<string, string>();

  edges.forEach(edge => {
    if (!childrenMap.has(edge.source)) childrenMap.set(edge.source, []);
    childrenMap.get(edge.source)!.push(edge.target);
    parentMap.set(edge.target, edge.source);
  });
  
  let rootNode = nodes.find(n => !parentMap.has(n.id));
  if (!rootNode) rootNode = nodes.length > 0 ? nodes[0] : undefined;

  const layoutedNodes: Node[] = [];
  const processedNodes = new Set<string>();

  const layout = (nodeId: string, x: number, y: number, isRoot = false) => {
    const node = nodeMap.get(nodeId);
    if (!node || processedNodes.has(nodeId)) return;

    processedNodes.add(nodeId);
    layoutedNodes.push({ ...node, position: { x, y } });

    const children = childrenMap.get(nodeId) || [];
    const totalChildren = children.length;
    
    // Simple vertical tree layout
    const xOffset = x + 250;
    const ySpacing = 100;
    let yStart = y - ((totalChildren - 1) * ySpacing) / 2;

    children.forEach((childId, index) => {
        const childY = yStart + (index * ySpacing);
        layout(childId, xOffset, childY);
    });
  };

  if(rootNode){
    layout(rootNode.id, 0, 0, true);
  }
  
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
  
  const updateNodeSize = useCallback((nodeId: string, width: number) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === nodeId) {
          return { ...node, style: { ...node.style, width } };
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
            updateNodeLabel={updateNodeLabel}
            addNode={addNode}
            deleteNode={deleteNode}
            updateNodeColor={updateNodeColor}
            updateNodeSize={updateNodeSize}
        />
    ),
  }), [addNode, deleteNode, updateNodeLabel, updateNodeColor, updateNodeSize]);


  const onNodesChange: OnNodesChange = useCallback(
    (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
    []
  );
  
  const onEdgesChange: OnEdgesChange = useCallback(
    (changes: EdgeChange[]) => {
      if(isLocked) return;
      setEdges((eds) => applyEdgeChanges(changes, eds))
    },
    [isLocked]
  );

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
                  <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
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
