
'use client';

import { useState, useCallback, KeyboardEvent, useEffect, useRef } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { Textarea } from '@/components/ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Plus, Trash2 } from 'lucide-react';

interface CustomNodeProps extends NodeProps {
    updateNodeLabel: (nodeId: string, label: string) => void;
    addNode: (parentNodeId: string) => void;
    deleteNode: (nodeId: string) => void;
}

function CustomNode({ id, data, isConnectable, updateNodeLabel, addNode, deleteNode }: CustomNodeProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [label, setLabel] = useState(data.label);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleDoubleClick = () => {
    setIsEditing(true);
  };

  const handleBlur = useCallback(() => {
    setIsEditing(false);
    updateNodeLabel(id, label);
  }, [id, label, updateNodeLabel]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleBlur();
      }
    },
    [handleBlur]
  );
  
  const handleAddClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    addNode(id);
  };

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    deleteNode(id);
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
        className="px-4 py-2 shadow-md rounded-md border-2 border-stone-400 bg-card w-[180px] min-h-[50px] flex items-center justify-center text-center"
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
          />
        ) : (
          <div className="nodrag">{label}</div>
        )}
      </div>

      <Popover>
        <PopoverTrigger asChild>
          <button className="nodrag nopan absolute -bottom-[7px] left-1/2 -translate-x-1/2 w-4 h-4 flex items-center justify-center cursor-pointer">
            <Handle
              type="source"
              position={Position.Bottom}
              isConnectable={isConnectable}
              className="!w-3 !h-3 !bg-black hover:!bg-gray-700 !relative !transform-none !top-auto !left-auto"
            />
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-1" side="bottom">
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleAddClick}>
              <Plus className="h-4 w-4" />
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
