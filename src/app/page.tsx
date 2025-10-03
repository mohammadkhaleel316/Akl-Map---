
'use client';

import type { Edge, Node, OnEdgesChange, OnNodesChange, ReactFlowInstance, NodeChange, EdgeChange, XYPosition } from '@xyflow/react';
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
  useSidebar,
} from '@/components/ui/sidebar';
import NodeToolbar from '@/components/mind-map/node-toolbar';
import { Button } from '@/components/ui/button';
import { PanelLeftOpen, PanelRightOpen, Wrench } from 'lucide-react';
import CustomNode from '@/components/mind-map/custom-node';


const getLayoutedNodes = (nodes: Node[], edges: Edge[]): { nodes: Node[], edges: Edge[] } => {
  if (nodes.every(node => node.position && node.position.x !== 0 && node.position.y !== 0)) {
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

function Home() {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [reactFlowInstance, setReactFlowInstance] = useState<ReactFlowInstance | null>(null);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [isToolbarOpen, setToolbarOpen] = useState(false);
  const [isLocked, setIsLocked] = useState(false);


  const { toast } = useToast();
  const { open, toggleSidebar } = useSidebar();
  
  const updateNodeLabel = (nodeId: string, label: string) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === nodeId) {
          return { ...node, data: { ...node.data, label } };
        }
        return node;
      })
    );
  };
  
  const nodeTypes = useMemo(() => ({
      custom: (props: any) => <CustomNode {...props} data={{ ...props.data, updateNodeLabel }} />,
  }), []);


  const onNodesChange: OnNodesChange = useCallback(
    (changes) => {
      setNodes((currentNodes) => {
        const nextNodes = applyNodeChanges(changes, currentNodes);
  
        const selectionChange = changes.find(
          (change) => change.type === 'select'
        );

        if (selectionChange) {
           const nodeId = selectionChange.id;
           const isSelecting = selectionChange.selected;
   
           if (isSelecting) {
             const node = nextNodes.find((n) => n.id === nodeId);
             setSelectedNode(node || null);
           } else if (selectedNode?.id === nodeId) {
             // Deselecting the currently selected node
             const anyOtherNodeSelected = nextNodes.some(
               (n) => n.selected
             );
             if (!anyOtherNodeSelected) {
               setSelectedNode(null);
             }
           }
        }
    
        const positionChange = changes.find(
          (change) =>
            change.type === 'position' &&
            change.id === selectedNode?.id &&
            'position' in change &&
            change.position
        );

        if (positionChange && 'position' in positionChange && positionChange.position) {
            setSelectedNode((sn) => (sn ? { ...sn, position: positionChange.position! } : null));
        }

        return nextNodes;
      });
    },
    [setNodes, selectedNode]
  );
  
  const onEdgesChange: OnEdgesChange = useCallback(
    (changes: EdgeChange[]) => {
      setEdges((eds) => applyEdgeChanges(changes, eds));
    },
    [setEdges]
  );

  const handleGenerateMap = async (data: { input: string; inputType: 'topic' | 'text' }) => {
    setIsLoading(true);
    toggleSidebar();
    setSelectedNode(null);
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
  
  const deleteNode = (nodeId: string) => {
    setNodes(nds => nds.filter(node => node.id !== nodeId));
    setEdges(eds => eds.filter(edge => edge.source !== nodeId && edge.target !== nodeId));
    setSelectedNode(null);
  };

  const addNode = (parentNodeId: string) => {
    const parentNode = nodes.find(node => node.id === parentNodeId);
    if (!parentNode || !parentNode.position) return;
  
    const newNodeId = `${Date.now()}`;
    const newNode: Node = {
      id: newNodeId,
      type: 'custom',
      data: { label: 'عقدة جديدة' },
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
  };
  
  const toggleToolbar = () => setToolbarOpen(prev => !prev);
  const onToggleLock = () => setIsLocked((prev) => !prev);

  const onPaneClick = () => {
    setSelectedNode(null);
    const changes: NodeChange[] = nodes.filter(n => n.selected).map(n => ({ type: 'select', id: n.id, selected: false }));
    onNodesChange(changes);
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-background text-foreground">
       <AppHeader
        reactFlowInstance={reactFlowInstance}
        hasNodes={nodes.length > 0}
        onToggleToolbar={toggleToolbar}
        isToolbarOpen={isToolbarOpen}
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
                onPaneClick={onPaneClick}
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
               {selectedNode && !isLocked && (
                <NodeToolbar
                  node={selectedNode}
                  onDelete={() => deleteNode(selectedNode.id)}
                  onAdd={() => addNode(selectedNode.id)}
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
