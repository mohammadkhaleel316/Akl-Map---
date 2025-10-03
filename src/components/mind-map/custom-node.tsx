
'use client';

import { useState, useCallback } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { Textarea } from '@/components/ui/textarea';

function CustomNode({ id, data, isConnectable }: NodeProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [label, setLabel] = useState(data.label);

  const onDoubleClick = useCallback(() => {
    setIsEditing(true);
  }, []);

  const onBlur = useCallback(() => {
    setIsEditing(false);
    data.updateNodeLabel(id, label);
  }, [id, label, data]);

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        onBlur();
      }
    },
    [onBlur]
  );

  return (
    <>
      <Handle type="target" position={Position.Top} isConnectable={isConnectable} />
      <div
        onDoubleClick={onDoubleClick}
        className="px-4 py-2 shadow-md rounded-md border-2 border-stone-400 bg-card w-[180px] min-h-[50px] flex items-center justify-center"
      >
        {isEditing ? (
          <Textarea
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            onBlur={onBlur}
            onKeyDown={onKeyDown}
            autoFocus
            className="w-full p-0 m-0 text-center bg-transparent border-none resize-none focus-visible:ring-0"
          />
        ) : (
          <div className="text-center">{label}</div>
        )}
      </div>
      <Handle type="source" position={Position.Bottom} isConnectable={isConnectable} />
    </>
  );
}

export default CustomNode;
