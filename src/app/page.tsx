
'use client';

import type { Edge, Node, OnEdgesChange, OnNodesChange, ReactFlowInstance, NodeChange, EdgeChange } from '@xyflow/react';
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
  // If AI provided positions, use them.
  if (nodes.every(node => node.position && (node.position.x !== 0 || node.position.y !== 0))) {
    return { nodes, edges };
  }

  // Fallback to auto-layout if no positions from AI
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
  
  // If no clear root, pick the first node as a fallback
  if (!rootNode && nodes.length > 0) {
      rootNode = nodes[0];
  }

  if (!rootNode) { // If still no root, use grid layout
      const { nodes: layoutedNodes } = getGridLayout(nodes);
      return { nodes: layoutedNodes, edges };
  }

  const layout = (nodeId: string, x: number, y: number, level: number): Node[] => {
    const node = nodeMap.get(nodeId);
    if (!node) return [];

    const layouted: Node[] = [{ ...node, position: { x, y }, style: { width: 180, minHeight: 50 } }];
    const children = childrenMap.get(nodeId) || [];
    const radius = 250 + level * 50;
    const angleStep = children.length > 1 ? (2 * Math.PI) / children.length : 0;

    children.forEach((childId, i) => {
      const angle = angleStep * i - Math.PI / 2; // Start from top
      const childX = x + radius * Math.cos(angle);
      const childY = y + radius * Math.sin(angle);
      layouted.push(...layout(childId, childX, childY, level + 1));
    });

    return layouted;
  };
  
  const finalNodes = layout(rootNode.id, 0, 0, 0);
  const finalNodeMap = new Map(finalNodes.map(n => [n.id, n]));
  
  // Ensure all nodes from the original list are included and positioned
  const allLayoutedNodes = nodes.map(n => {
    const layoutedNode = finalNodeMap.get(n.id);
    if (layoutedNode) {
      return layoutedNode;
    }
    // If a node was not part of the tree (e.g. disconnected), place it somewhere
    return { ...n, position: n.position || { x: Math.random() * 400, y: Math.random() * 400 }};
  });


  return { nodes: allLayoutedNodes, edges };
};

const getGridLayout = (nodes: Node[]) => {
    const nodeWidth = 180;
    const nodeHeight = 50;
    const nodesWithPositions = nodes.map((node, i) => ({
      ...node,
      position: {
        x: (i % 5) * (nodeWidth + 60),
        y: Math.floor(i / 5) * (nodeHeight + 60)
      },
    }));
    return { nodes: nodesWithPositions };
}

function Home() {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [reactFlowInstance, setReactFlowInstance] = useState<ReactFlowInstance | null>(null);
  const [isToolbarOpen, setToolbarOpen] = useState(false);
  const [isLocked, setIsLocked] = useState(false);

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
      position: {
        x: parentNode.position.x,
        y: parentNode.position.y + 100, 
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
        />
    ),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [addNode, deleteNode, updateNodeLabel]);


  const onNodesChange: OnNodesChange = useCallback(
    (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
    []
  );
  
  const onEdgesChange: OnEdgesChange = useCallback(
    (changes: EdgeChange[]) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    []
  );

  const handleGenerateMap = async (data: { input: string; inputType: 'topic' | 'text' }) => {
    setIsLoading(true);
    setNodes([]);
    setEdges([]);

    try {
      const result = await generateMindMapFromInput(data);
      if (result.nodes && result.edges) {
        const nodesWithTypes = result.nodes.map(node => ({ ...node, type: 'custom' }));
        const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedNodes(nodesWithTypes, result.edges);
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

  return (
    <div className="flex flex-col h-screen w-screen bg-background text-foreground">
       <AppHeader
        isToolbarOpen={isToolbarOpen}
        onToggleToolbar={toggleToolbar}
        onExportImage={() => exportAsImage(reactFlowInstance)}
        onExportPdf={() => exportAsPdf(reactFlowInstance)}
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
              <MindMapCanvas
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onInit={setReactFlowInstance}
                isLocked={isLocked}
                nodeTypes={nodeTypes}
              />
               {isToolbarOpen && (
                <Toolbar 
                    reactFlowInstance={reactFlowInstance} 
                    onClose={toggleToolbar}
                    onToggleLock={onToggleLock}
                    isLocked={isLocked}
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
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none bg-background/50">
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

    