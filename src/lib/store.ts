
'use client';
import { create } from 'zustand';
import {
  type Edge,
  type Node,
  type OnNodesChange,
  type OnEdgesChange,
  type EdgeChange,
  type NodeChange,
  applyNodeChanges,
  applyEdgeChanges,
} from '@xyflow/react';
import { generateMindMapFromInput } from '@/ai/flows/generate-mind-map-from-input';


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


type RFState = {
  nodes: Node[];
  edges: Edge[];
  isLoading: boolean;
  isLocked: boolean;
  backgroundColor: string;
  setNodes: (nodes: Node[]) => void;
  setEdges: (edges: Edge[]) => void;
  onNodesChange: OnNodesChange;
  onEdgesChange: OnEdgesChange;
  updateNodeLabel: (nodeId: string, label: string) => void;
  updateNodeColor: (nodeId: string, color: string) => void;
  updateNodeSize: (nodeId: string, increment: number) => void;
  setAllNodesShape: (shape: string) => void;
  setAllEdgesType: (type: 'default' | 'straight' | 'step' | 'smoothstep') => void;
  toggleAllEdgesAnimation: (animated: boolean) => void;
  addNode: (parentNodeId: string) => void;
  deleteNode: (nodeId: string) => void;
  toggleLock: () => void;
  setBackgroundColor: (color: string) => void;
  generateMap: (data: { input: string, inputType: 'topic' | 'text' }) => Promise<void>;
};

const defaultEdgeStyle = {
    stroke: '#000',
    strokeWidth: 2,
};

export const useStore = create<RFState>((set, get) => ({
  nodes: [],
  edges: [],
  isLoading: false,
  isLocked: false,
  backgroundColor: '#f0f8ff',
  setNodes: (nodes) => set({ nodes }),
  setEdges: (edges) => set({ edges }),
  onNodesChange: (changes: NodeChange[]) => {
    set({
      nodes: applyNodeChanges(changes, get().nodes),
    });
  },
  onEdgesChange: (changes: EdgeChange[]) => {
    if (get().isLocked) return;
    set({
      edges: applyEdgeChanges(changes, get().edges),
    });
  },
  updateNodeLabel: (nodeId, label) => {
    set({
      nodes: get().nodes.map((node) => {
        if (node.id === nodeId) {
          return { ...node, data: { ...node.data, label } };
        }
        return node;
      }),
    });
  },
  updateNodeColor: (nodeId, color) => {
    set({
      nodes: get().nodes.map((node) => {
        if (node.id === nodeId) {
          return { ...node, data: { ...node.data, color } };
        }
        return node;
      }),
    });
  },
  updateNodeSize: (nodeId, increment) => {
    set({
      nodes: get().nodes.map((node) => {
        if (node.id === nodeId) {
          const currentWidth = typeof node.style?.width === 'number' ? node.style.width : 180;
          const newWidth = Math.max(100, currentWidth + increment);
          
          return {
            ...node,
            style: { ...node.style, width: newWidth },
          };
        }
        return node;
      }),
    });
  },
    setAllNodesShape: (shape: string) => {
        set({
        nodes: get().nodes.map((node) => ({
            ...node,
            data: { ...node.data, shape: shape },
        })),
        });
    },
    setAllEdgesType: (type) => {
        set({
            edges: get().edges.map((edge) => ({
                ...edge,
                type: type,
            })),
        });
    },
    toggleAllEdgesAnimation: (animated) => {
        set({
            edges: get().edges.map((edge) => ({
                ...edge,
                animated: animated,
            })),
        });
    },
  addNode: (parentNodeId) => {
    const parentNode = get().nodes.find(node => node.id === parentNodeId);
    if (!parentNode || !parentNode.position) return;

    const newNodeId = `${Date.now()}`;
    const newNode: Node = {
      id: newNodeId,
      type: 'custom',
      data: {
        label: 'عقدة جديدة',
        color: parentNode.data.color,
        shape: parentNode.data.shape || 'rectangle',
      },
      style: { width: parentNode.style?.width || 180, minHeight: 50 },
      position: {
        x: parentNode.position.x,
        y: parentNode.position.y + (parentNode.style?.height || 50) + 70,
      },
    };

    const newEdge: Edge = {
      id: `e${parentNodeId}-${newNodeId}`,
      source: parentNodeId,
      target: newNodeId,
      animated: true,
      type: get().edges[0]?.type || 'default',
      style: defaultEdgeStyle
    };

    set({ nodes: [...get().nodes, newNode], edges: [...get().edges, newEdge] });
  },
  deleteNode: (nodeId) => {
    set({
      nodes: get().nodes.filter(node => node.id !== nodeId),
      edges: get().edges.filter(edge => edge.source !== nodeId && edge.target !== nodeId),
    });
  },
  toggleLock: () => set((state) => ({ isLocked: !state.isLocked })),
  setBackgroundColor: (color) => set({ backgroundColor: color }),
  generateMap: async (data) => {
    set({ isLoading: true, nodes: [], edges: [] });
    try {
      const result = await generateMindMapFromInput(data);
      if (result.nodes && result.edges) {
        const nodesWithDefaults = result.nodes.map(node => ({
          ...node,
          type: 'custom',
          style: { width: 180, minHeight: 50 },
          data: { ...node.data, color: '#ffffff', shape: 'rectangle' }
        }));
        const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedNodes(nodesWithDefaults, result.edges);
        set({
            nodes: layoutedNodes,
            edges: layoutedEdges.map(edge => ({ ...edge, animated: true, style: defaultEdgeStyle })),
        });
      } else {
        throw new Error('لم يتمكن الذكاء الاصطناعي من إنشاء الخريطة. حاول مرة أخرى.');
      }
    } catch (error) {
        console.error(error);
        throw error; // Re-throw the error to be caught by the component
    } finally {
      set({ isLoading: false });
    }
  },
}));
