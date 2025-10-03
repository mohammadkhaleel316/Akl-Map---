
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
    const childrenMap = new Map<string, string[]>();

    edges.forEach(edge => {
        parentMap.set(edge.target, edge.source);
        if (!childrenMap.has(edge.source)) {
            childrenMap.set(edge.source, []);
        }
        childrenMap.get(edge.source)!.push(edge.target);
    });

    const roots = nodes.filter(n => !parentMap.has(n.id));

    const layoutedNodes: Node[] = [];
    const processedNodes = new Set<string>();

    const layout = (nodeId: string, x: number, y: number, level = 0, parentY = 0) => {
        const node = nodeMap.get(nodeId);
        if (!node || processedNodes.has(nodeId)) return;
        processedNodes.add(nodeId);

        const children = childrenMap.get(nodeId) || [];
        const totalChildren = children.length;
        
        // Calculate total subtree height to center the parent
        const getSubtreeHeight = (id: string): number => {
            const childIds = childrenMap.get(id) || [];
            if (childIds.length === 0) return 120; // Height for a single node
            return childIds.map(getSubtreeHeight).reduce((sum, h) => sum + h, 0);
        };
        
        const subtreeHeight = getSubtreeHeight(nodeId);
        const nodeX = level * 250;
        let nodeY = y;
        
        if (totalChildren > 0) {
            let currentY = y - (subtreeHeight / 2);
            children.forEach((childId) => {
                const childSubtreeHeight = getSubtreeHeight(childId);
                const childY = currentY + childSubtreeHeight / 2;
                layout(childId, nodeX + 250, childY, level + 1, nodeY);
                currentY += childSubtreeHeight;
            });
            // Center the parent node relative to its children
            const firstChild = nodeMap.get(children[0]);
            const lastChild = nodeMap.get(children[children.length - 1]);
            if (firstChild && firstChild.position && lastChild && lastChild.position) {
                 nodeY = (firstChild.position.y + lastChild.position.y) / 2;
            } else if (children.length > 0) {
                 const childPositions = children.map(cid => layoutedNodes.find(n => n.id === cid)?.position.y || 0).filter(p => p !== 0);
                 if(childPositions.length > 0) {
                    nodeY = (Math.min(...childPositions) + Math.max(...childPositions)) / 2;
                 }
            }
        }
        
        layoutedNodes.push({ ...node, position: { x: nodeX, y: nodeY } });
    };

    roots.forEach((root, index) => {
        const totalHeight = getSubtreeHeight(root.id);
        layout(root.id, 0, (totalHeight / 2) + (index * (totalHeight + 100)));
    });
    
    // Position any remaining orphan nodes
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
    stroke: '#6b7280',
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
      type: get().edges[0]?.type || 'smoothstep',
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
            edges: layoutedEdges.map(edge => ({ ...edge, type: 'smoothstep', animated: true, style: defaultEdgeStyle })),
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

    