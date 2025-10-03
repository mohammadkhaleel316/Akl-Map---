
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

    const getSubtreeWidth = (id: string): number => {
        const children = childrenMap.get(id) || [];
        if (children.length === 0) {
            return 220; // Base width for a leaf node
        }
        const randomFactor = 0.9 + Math.random() * 0.2; // between 0.9 and 1.1
        const childrenWidth = children.map(getSubtreeWidth).reduce((sum, w) => sum + w, 0);
        return Math.max(childrenWidth * randomFactor, 220);
    };

    const layout = (nodeId: string, x: number, y: number, level = 0) => {
        const node = nodeMap.get(nodeId);
        if (!node || processedNodes.has(nodeId)) return;
        processedNodes.add(nodeId);

        const children = childrenMap.get(nodeId) || [];
        const totalChildren = children.length;

        const ySpacing = level === 0 ? 180 : 150;
        let nodeX = x;
        const nodeY = y;

        if (totalChildren > 0) {
            const subtreeWidth = getSubtreeWidth(nodeId);
            let currentX = x - subtreeWidth / 2;

            children.forEach((childId) => {
                const childSubtreeWidth = getSubtreeWidth(childId);
                const childX = currentX + childSubtreeWidth / 2;
                layout(childId, childX, nodeY + ySpacing, level + 1);
                currentX += childSubtreeWidth;
            });

            const childPositions = children
                .map(cid => layoutedNodes.find(n => n.id === cid)?.position.x)
                .filter((p): p is number => p !== undefined);

            if (childPositions.length > 0) {
                nodeX = (Math.min(...childPositions) + Math.max(...childPositions)) / 2;
            }
        }

        layoutedNodes.push({ ...node, position: { x: nodeX, y: nodeY } });
    };

    let totalXOffset = 0;
    roots.forEach((root) => {
        const subtreeWidth = getSubtreeWidth(root.id);
        layout(root.id, totalXOffset + subtreeWidth / 2, 0);
        totalXOffset += subtreeWidth + 150;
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
  updateNodeFontSize: (nodeId: string, increment: number) => void;
  updateNodeRotation: (nodeId: string, increment: number) => void;
  cycleNodeShape: () => void;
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

const availableShapes = ['rectangle', 'circle', 'diamond', 'pill', 'parallelogram'];
let currentShapeIndex = 0;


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
  updateNodeFontSize: (nodeId, increment) => {
    set({
        nodes: get().nodes.map((node) => {
            if (node.id === nodeId) {
                const currentSize = node.data.fontSize || 14;
                const newSize = Math.max(8, currentSize + increment); // Set a min size of 8px
                return { ...node, data: { ...node.data, fontSize: newSize } };
            }
            return node;
        }),
    });
  },
  updateNodeRotation: (nodeId, increment) => {
    set({
      nodes: get().nodes.map((node) => {
        if (node.id === nodeId) {
          const currentRotation = node.data.rotation || 0;
          return { ...node, data: { ...node.data, rotation: currentRotation + increment } };
        }
        return node;
      }),
    });
  },
  cycleNodeShape: () => {
    currentShapeIndex = (currentShapeIndex + 1) % availableShapes.length;
    const nextShape = availableShapes[currentShapeIndex];
    set({
        nodes: get().nodes.map((node) => ({
            ...node,
            data: { ...node.data, shape: nextShape },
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
        fontSize: parentNode.data.fontSize || 14,
        rotation: 0,
      },
      style: { width: parentNode.style?.width || 180, minHeight: 50 },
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
      // Reset shape index on new map generation
      currentShapeIndex = 0; 
      const result = await generateMindMapFromInput(data);
      if (result.nodes && result.edges) {
        const nodesWithDefaults = result.nodes.map(node => ({
          ...node,
          type: 'custom',
          style: { width: 180, minHeight: 50 },
          data: { ...node.data, color: '#ffffff', shape: 'rectangle', fontSize: 14, rotation: 0 }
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
