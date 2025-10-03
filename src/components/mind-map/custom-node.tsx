
'use client';

import { useState, KeyboardEvent, useEffect, useRef, MouseEvent } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { Textarea } from '@/components/ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Plus, Trash2, Pencil, Palette, Minus } from 'lucide-react';
import { getTextColorForBackground } from '@/lib/color-utils';

interface CustomNodeProps extends NodeProps {
    updateNodeLabel: (nodeId: string, label: string) => void;
    addNode: (parentNodeId: string) => void;
    deleteNode: (nodeId: string) => void;
    updateNodeColor: (nodeId: string, color: string) => void;
    updateNodeSize: (nodeId: string, width: number) => void;
}

function CustomNode({ id, data, style, isConnectable, updateNodeLabel, addNode, deleteNode, updateNodeColor, updateNodeSize }: CustomNodeProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [label, setLabel] = useState(data.label);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  const nodeColor = data.color || '#ffffff';
  const textColor = getTextColorForBackground(nodeColor);

  const nodeStyles = {
    backgroundColor: nodeColor,
    color: textColor,
    borderColor: textColor === 'white' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)',
    width: style?.width || 180,
  };
  const textAreaStyle = {
    color: textColor,
  }

  const handleEditClick = (e: MouseEvent) => {
    e.stopPropagation();
    setIsPopoverOpen(false);
    setIsEditing(true);
  };

  const handleAddClick = (e: MouseEvent) => {
    e.stopPropagation();
    addNode(id);
    setIsPopoverOpen(false);
  };

  const handleDeleteClick = (e: MouseEvent) => {
    e.stopPropagation();
    deleteNode(id);
    setIsPopoverOpen(false);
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

  const handleSizeChange = (increment: number) => {
    const currentWidth = (style?.width as number) || 180;
    const newWidth = Math.max(100, currentWidth + increment); // min width 100
    updateNodeSize(id, newWidth);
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
        className="nodrag px-4 py-2 shadow-md rounded-md border-2 w-full h-full flex items-center justify-center text-center transition-all"
      >
        {isEditing ? (
          <Textarea
            ref={textareaRef}
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            className="w-full p-0 m-0 text-center bg-transparent border-none resize-none focus-visible:ring-0"
            autoFocus
            style={textAreaStyle}
          />
        ) : (
          <div className="w-full h-full cursor-grab">{label}</div>
        )}
      </div>

      <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
        <PopoverTrigger asChild>
          <div className="nodrag nopan absolute -bottom-[7px] left-1/2 -translate-x-1/2 w-4 h-4 flex items-center justify-center cursor-pointer">
            <Handle
              type="source"
              position={Position.Bottom}
              isConnectable={isConnectable}
              className="!w-3 !h-3 !bg-black hover:!bg-gray-700 !relative !transform-none !top-auto !left-auto"
            />
          </div>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-1" side="bottom" onOpenAutoFocus={(e) => e.preventDefault()}>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleEditClick}>
              <Pencil className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleAddClick}>
              <Plus className="h-4 w-4" />
            </Button>
             <div className="relative">
                <label htmlFor={`color-picker-${id}`} className="cursor-pointer h-8 w-8 flex items-center justify-center hover:bg-accent rounded-md">
                    <Palette className="h-4 w-4" />
                </label>
                <input
                    id={`color-picker-${id}`}
                    type="color"
                    defaultValue={nodeColor}
                    onChange={(e) => updateNodeColor(id, e.target.value)}
                    className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                />
            </div>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleSizeChange(20)}>
              <Plus className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleSizeChange(-20)}>
              <Minus className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleDeleteClick}>
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </>
  );
}

export default CustomNode;
