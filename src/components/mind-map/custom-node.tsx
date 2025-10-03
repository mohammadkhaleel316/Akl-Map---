
'use client';

import { useState, KeyboardEvent, useEffect, useRef, MouseEvent } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { Textarea } from '@/components/ui/textarea';
import { getTextColorForBackground } from '@/lib/color-utils';
import  NodeToolbar  from './node-toolbar';

interface CustomNodeData {
    label: string;
    color: string;
    updateNodeLabel: (nodeId: string, label: string) => void;
    addNode: (parentNodeId: string) => void;
    deleteNode: (nodeId: string) => void;
    updateNodeColor: (nodeId: string, color: string) => void;
    updateNodeSize: (nodeId: string, increment: number) => void;
}


function CustomNode({ id, data, style, isConnectable, selected }: NodeProps<CustomNodeData>) {
  const [isEditing, setIsEditing] = useState(false);
  const [label, setLabel] = useState(data.label);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  const { 
    updateNodeLabel,
    addNode,
    deleteNode,
    updateNodeColor,
    updateNodeSize 
  } = data;
  
  const nodeColor = data.color || '#ffffff';
  const textColor = getTextColorForBackground(nodeColor);

  const nodeStyles = {
    backgroundColor: nodeColor,
    color: textColor,
    borderColor: selected ? 'hsl(var(--primary))' : (textColor === 'white' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)'),
    width: style?.width || 180,
  };
  const textAreaStyle = {
    color: textColor,
  }

  const handleDoubleClick = () => {
    setIsEditing(true);
  };

  const handleBlur = () => {
    setIsEditing(false);
    if (label.trim() !== data.label && updateNodeLabel) {
        updateNodeLabel(id, label);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleBlur();
      }
  };

  useEffect(() => {
    setLabel(data.label);
  }, [data.label]);

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.select();
    }
  }, [isEditing]);


  return (
    <>
      <Handle type="target" position={Position.Top} isConnectable={isConnectable} className="!bg-stone-400" />
      <div
        style={nodeStyles}
        className="px-4 py-2 shadow-md rounded-md border-2 w-full h-full flex items-center justify-center text-center transition-all"
        onDoubleClick={handleDoubleClick}
      >
        {isEditing ? (
          <Textarea
            ref={textareaRef}
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            className="nodrag w-full p-0 m-0 text-center bg-transparent border-none resize-none focus-visible:ring-0"
            autoFocus
            style={textAreaStyle}
          />
        ) : (
          <div className="w-full h-full">{label}</div>
        )}
      </div>
      <Handle type="source" position={Position.Bottom} isConnectable={isConnectable} className="!bg-stone-400" />
      
      {selected && (
        <NodeToolbar
          nodeId={id}
          onEdit={() => setIsEditing(true)}
          onAdd={() => addNode && addNode(id)}
          onDelete={() => deleteNode && deleteNode(id)}
          onColorChange={(color) => updateNodeColor && updateNodeColor(id, color)}
          onSizeChange={(increment) => updateNodeSize && updateNodeSize(id, increment)}
          currentColor={nodeColor}
        />
      )}
    </>
  );
}

export default CustomNode;

    