
'use client';

import { useState, KeyboardEvent, useEffect, useRef } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { Textarea } from '@/components/ui/textarea';
import NodeToolbar  from './node-toolbar';
import { useStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { getTextColorForBackground } from '@/lib/color-utils';

function CustomNode({ id, data, style, isConnectable, selected }: NodeProps<any>) {
  const [isEditing, setIsEditing] = useState(false);
  const [label, setLabel] = useState(data.label);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  const { updateNodeLabel } = useStore();
  
  const nodeColor = data.color || '#ffffff';
  const nodeShape = data.shape || 'rectangle';
  const fontSize = data.fontSize || 14;
  const rotation = data.rotation || 0;
  
  const textColor = getTextColorForBackground(nodeColor);

  const nodeStyles = {
    backgroundColor: nodeColor,
    color: textColor,
    borderColor: selected ? 'hsl(var(--primary))' : (textColor === 'white' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)'),
    width: style?.width || 180,
    minHeight: style?.minHeight || 'auto',
    height: nodeShape === 'circle' || nodeShape === 'diamond' ? (style?.width || 180) : 'auto',
    fontSize: `${fontSize}px`,
    transform: `rotate(${rotation}deg)`,
  };

  const shapeClasses = {
      rectangle: 'rounded-md',
      circle: 'rounded-full',
      diamond: 'transform rotate-45 scale-[0.707]',
      pill: 'rounded-full',
      parallelogram: 'transform -skew-x-12',
  }

  const innerShapeClasses = {
      rectangle: '',
      circle: '',
      diamond: 'transform -rotate-45 scale-[1.414]',
      pill: '',
      parallelogram: 'transform skew-x-12',
  }

  const textAreaStyle = {
    color: textColor,
    fontSize: `${fontSize}px`,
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
            (nodeShape === 'circle' || nodeShape === 'diamond') && 'aspect-square'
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
            <div className="w-full h-full p-2 flex items-center justify-center">{label}</div>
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
