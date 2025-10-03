
'use client';

import { useState, useCallback, KeyboardEvent, useEffect, useRef } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { Textarea } from '@/components/ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Plus, Trash2, Pencil } from 'lucide-react';

interface CustomNodeProps extends NodeProps {
    updateNodeLabel: (nodeId: string, label: string) => void;
    addNode: (parentNodeId: string) => void;
    deleteNode: (nodeId: string) => void;
}

function CustomNode({ id, data, isConnectable, updateNodeLabel, addNode, deleteNode }: CustomNodeProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [label, setLabel] = useState(data.label);
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const onBlur = useCallback(() => {
    setIsEditing(false);
    updateNodeLabel(id, label);
  }, [id, label, updateNodeLabel]);

  const onKeyDown = useCallback(
    (e: KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        onBlur();
      }
    },
    [onBlur]
  );
  
  const handleEditClick = () => {
    setIsPopoverOpen(false);
    setIsEditing(true);
  };
  
  const handleAddClick = () => {
    setIsPopoverOpen(false);
    addNode(id);
  }

  const handleDeleteClick = () => {
    setIsPopoverOpen(false);
    deleteNode(id);
  }

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.select();
    }
  }, [isEditing]);


  return (
    <>
      <Handle type="target" position={Position.Top} isConnectable={isConnectable} />
      <div
        className="px-4 py-2 shadow-md rounded-md border-2 border-stone-400 bg-card w-[180px] min-h-[50px] flex items-center justify-center"
      >
        {isEditing ? (
          <Textarea
            ref={textareaRef}
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            onBlur={onBlur}
            onKeyDown={onKeyDown}
            className="w-full p-0 m-0 text-center bg-transparent border-none resize-none focus-visible:ring-0"
          />
        ) : (
          <div className="text-center">{label}</div>
        )}
      </div>

      <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
        <PopoverTrigger asChild>
          <div className="nodrag nopan">
            <Handle
              type="source"
              position={Position.Bottom}
              isConnectable={isConnectable}
              className="!w-3 !h-3 !bg-black cursor-pointer hover:!bg-gray-700"
            />
          </div>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-1" side="bottom">
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleEditClick}>
              <Pencil className="h-4 w-4" />
            </Button>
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
