// src/components/Card/Card.tsx

import React, { useState, useRef } from 'react';
import { useDrag, useDrop } from 'react-dnd';
import { Button } from 'antd'; // Import Button from antd
import EditCardModal from '../EditCardModal/EditCardModal';
import { UserOutlined, TagsOutlined, CalendarOutlined, CheckSquareOutlined, TeamOutlined, PaperClipOutlined, PictureOutlined, RightOutlined, CopyOutlined, FolderOutlined } from '@ant-design/icons';
import './Card.css';

interface CardData {
  id: string;
  text: string;
  done: boolean;
  listId: string;
}

interface CardProps {
  card: CardData;
  cardIndex: number;
  listId: string;
  allLists: { id: string; title: string }[];
  toggleCardDone: (cardId: string) => void;
  archiveCard: (cardId: string) => void;
  editCardText: (cardId: string, newText: string) => void;
  moveCard: (cardId: string, newListId: string) => void;
  reorderCard: (dragCardId: string, hoverCardId: string, listId: string) => void;
}

const Card: React.FC<CardProps> = ({ 
  card, 
  cardIndex, 
  listId, 
  allLists, 
  toggleCardDone, 
  archiveCard, 
  editCardText, 
  moveCard, 
  reorderCard 
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  // Drag functionality
  const [{ isDragging }, drag] = useDrag({
    type: 'CARD',
    item: { id: card.id, listId, index: cardIndex },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  // Drop functionality for reordering within the same list
  const [, drop] = useDrop({
    accept: 'CARD',
    hover(item: { id: string; listId: string; index: number }, monitor) {
      if (!cardRef.current) return;

      if (item.id === card.id) return;

      if (item.listId === listId) {
        const dragIndex = item.index;
        const hoverIndex = cardIndex;

        if (dragIndex === hoverIndex) return;

        reorderCard(item.id, card.id, listId);
        item.index = hoverIndex;
      }
    },
  });

  drag(drop(cardRef));

  const handleToggleDone = () => toggleCardDone(card.id);
  const handleArchive = () => archiveCard(card.id);
  const handleEditClick = () => setIsEditing(true);

  return (
    <>
      <div
        ref={cardRef}
        className={`card ${isDragging ? 'card--dragging' : ''} ${card.done ? 'card--done' : ''}`}
        style={{ opacity: isDragging ? 0.5 : 1 }}
      >
        <div className="card__content">
          <div className="card__checkbox-container">
            <svg
              className={`card__checkbox ${card.done ? 'card__checkbox--done' : ''}`}
              onClick={handleToggleDone}
              viewBox="0 0 24 24"
            >
              <circle cx="12" cy="12" r="10" />
              {card.done && <path d="M7 12l4 4 6-6" stroke="#fff" strokeWidth="2" fill="none" />}
            </svg>
          </div>
          <div className="card__text" onClick={handleEditClick}>
            {card.text}
          </div>
        </div>
        <div className="card__actions">
          {card.done && (
            <span
              className="card__action-icon"
              onClick={handleArchive}
              title="Archive card"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path 
                  d="M19 6V20a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6m4-6v6" 
                  stroke="#a0a6b7" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          )}
          <span 
            className="card__action-icon" 
            onClick={handleEditClick} 
            title="Edit card"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path 
                d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7.5 17.5l-4 1 1-4L16.5 3.5z" 
                stroke="#a0a6b7" 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round"
              />
              <path 
                d="M12 20h9" 
                stroke="#a0a6b7" 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </div>
      </div>
      {isEditing && (
        <EditCardModal
          card={card}
          allLists={allLists}
          onClose={() => setIsEditing(false)}
          onSave={(newText, newListId) => {
            if (newText !== card.text) editCardText(card.id, newText);
            if (newListId !== card.listId) moveCard(card.id, newListId);
            setIsEditing(false);
          }}
        />
      )}
    </>
  );
};

export default Card;