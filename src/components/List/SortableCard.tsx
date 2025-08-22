import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Button, EllipsisOutlined } from 'antd'; // Import Button and EllipsisOutlined from antd

interface SortableCardProps {
  id: string;
  content: string;
  onArchive: () => void;
}

const SortableCard: React.FC<SortableCardProps> = ({ id, content, onArchive }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="board__card"
    >
      {content}
      <Button icon={<EllipsisOutlined />} onClick={onArchive} style={{ float: 'right', background: 'transparent', border: 'none', color: '#fff' }} />
    </div>
  );
};

export default SortableCard;