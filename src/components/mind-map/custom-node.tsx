
'use client';

import { useState, KeyboardEvent, useEffect, useRef } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { Textarea } from '@/components/ui/textarea';
import NodeToolbar  from './node-toolbar';
import { useStore } from '@/lib/store';
import { cn } from '@/lib/utils';

function CustomNode({ id, data, style, isConnectable, selected }: NodeProps<any>) {
  const [isEditing, setIsEditing] = useState(false);
  const [label, setLabel] = useState(data.label);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  const { updateNodeLabel } = useStore();
  
  const nodeColor = data.color || '#ffffff';
  const nodeShape = data.shape || 'rectangle';
  
  // Determine text and border color based on the node's background color
  const Luma = (c: string) => {
    const hex = c.substring(1);
    const rgb = parseInt(hex, 16);
    const r = (rgb >> 16) & 0xff;
    const g = (rgb >> 8) & 0xff;
    const b = (rgb >> 0) & 0xff;
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const textColor = Luma(nodeColor) > 128 ? 'black' : 'white';

  const nodeStyles = {
    backgroundColor: nodeColor,
    color: textColor,
    borderColor: selected ? 'hsl(var(--primary))' : (textColor === 'white' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)'),
    width: style?.width || 180,
    height: style?.width || 180, // for circle and diamond
  };

  const shapeClasses = {
      rectangle: 'rounded-md',
      circle: 'rounded-full',
      diamond: 'transform rotate-45',
  }

  const innerShapeClasses = {
      rectangle: '',
      circle: '',
      diamond: 'transform -rotate-45',
  }

  const textAreaStyle = {
    color: textColor,
  }

  const handleDoubleClick = () => {
    setIsEditing(true);
  };

  const handleBlur = () => {
    setIsEditing(false);
    if (label.trim() !== data.label) {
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
      <Handle type="target" position={Position.Top} isConnectable={isConnectable} className="!bg-stone-400 !z-10" />
      <div
        style={nodeStyles}
        className={cn(
            "p-2 shadow-md border-2 flex items-center justify-center text-center transition-all",
            shapeClasses[nodeShape as keyof typeof shapeClasses],
            nodeShape === 'diamond' && '!h-auto', // override height for diamond
        )}
        onDoubleClick={handleDoubleClick}
      >
        <div className={cn('w-full h-full flex items-center justify-center', innerShapeClasses[nodeShape as keyof typeof innerShapeClasses])}>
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
            <div className="w-full h-full p-2">{label}</div>
            )}
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} isConnectable={isConnectable} className="!bg-stone-400 !z-10" />
      
      {selected && (
        <NodeToolbar
          nodeId={id}
          onEdit={() => setIsEditing(true)}
          currentColor={nodeColor}
        />
      )}
    </>
  );
}

export default CustomNode;
