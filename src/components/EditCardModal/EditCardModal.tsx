// src/components/EditCardModal/EditCardModal.tsx
import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { 
  UserOutlined, 
  TagsOutlined, 
  CalendarOutlined, 
  CheckSquareOutlined, 
  TeamOutlined, 
  PaperClipOutlined, 
  PictureOutlined, 
  RightOutlined, 
  CopyOutlined, 
  FolderOutlined 
} from '@ant-design/icons';
import { Button } from 'antd';
import './EditCardModal.css';

interface Comment {
  id: string;
  text: string;
  author: string;
  time: Date;
}

interface CardData {
  id: string;
  text: string;
  done: boolean;
  listId: string;
}

interface EditCardModalProps {
  card: CardData;
  allLists: { id: string; title: string }[];
  onClose: () => void;
  onSave: (newText: string, newListId: string, description: string, comments: Comment[]) => void;
}

const MoveCardModal: React.FC<{ onClose: () => void; onMove: (listId: string, position: number) => void; allLists: { id: string; title: string }[]; currentListId: string; currentPosition: number }> = ({ onClose, onMove, allLists, currentListId, currentPosition }) => {
  const [selectedListId, setSelectedListId] = useState(currentListId);
  const [position, setPosition] = useState(currentPosition);

  const handleMove = () => {
    onMove(selectedListId, position);
    onClose();
  };

  return createPortal(
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h3>Move Card</h3>
          <button className="modal-close-button" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          <div className="modal-main-content">
            <select value={selectedListId} onChange={(e) => setSelectedListId(e.target.value)}>
              {allLists.map(list => (
                <option key={list.id} value={list.id}>{list.title}</option>
              ))}
            </select>
            <select value={position} onChange={(e) => setPosition(Number(e.target.value))}>
              {Array.from({ length: 10 }, (_, i) => i + 1).map(pos => (
                <option key={pos} value={pos}>Position {pos}</option>
              ))}
            </select>
            <Button onClick={handleMove}>Move</Button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

const EditCardModal: React.FC<EditCardModalProps> = ({
  card,
  allLists,
  onClose,
  onSave
}) => {
  const [editedText, setEditedText] = useState(card.text);
  const [selectedListId, setSelectedListId] = useState(card.listId);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [description, setDescription] = useState('');
  const [isDescriptionEditing, setIsDescriptionEditing] = useState(false);
  const [comment, setComment] = useState('');
  const [isCommentEditing, setIsCommentEditing] = useState(false);
  const [savedComments, setSavedComments] = useState<Comment[]>([]);
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editedCommentText, setEditedCommentText] = useState('');
  const [showMoveModal, setShowMoveModal] = useState(false);
  const [isWatching, setIsWatching] = useState(false);

  const titleInputRef = useRef<HTMLInputElement>(null);
  const descriptionRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setSelectedListId(card.listId);
    setEditedText(card.text);
  }, [card.id, card.text, card.listId]);

  useEffect(() => {
    if (isEditingTitle && titleInputRef.current) {
      titleInputRef.current.focus();
      titleInputRef.current.select();
    }
  }, [isEditingTitle]);

  useEffect(() => {
    if (isDescriptionEditing && descriptionRef.current) {
      descriptionRef.current.focus();
    }
  }, [isDescriptionEditing]);

  const handleTitleSave = () => {
    setIsEditingTitle(false);
    onSave(editedText.trim(), selectedListId, description, savedComments);
    onClose();
  };

  const handleDescriptionSave = () => {
    setIsDescriptionEditing(false);
  };

  const handleDescriptionCancel = () => {
    setDescription('');
    setIsDescriptionEditing(false);
  };

  const handleCommentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setComment(e.target.value);
    setIsCommentEditing(e.target.value.length > 0);
  };

  const handleCommentSave = () => {
    if (comment.trim() !== '') {
      const newComment = {
        id: Date.now().toString(),
        text: comment,
        author: 'User',
        time: new Date(),
      };
      setSavedComments([...savedComments, newComment]);
      setComment('');
      setIsCommentEditing(false);
    }
  };

  const handleDeleteComment = (commentId: string) => {
    setSavedComments(savedComments.filter(comment => comment.id !== commentId));
  };

  const handleEditComment = (comment: Comment) => {
    setEditingCommentId(comment.id);
    setEditedCommentText(comment.text);
  };

  const handleSaveEditedComment = (commentId: string) => {
    setSavedComments(savedComments.map(comment =>
      comment.id === commentId ? { ...comment, text: editedCommentText } : comment
    ));
    setEditingCommentId(null);
    setEditedCommentText('');
  };

  const handleCancelEdit = () => {
    setEditingCommentId(null);
    setEditedCommentText('');
  };

  const handleToggleWatch = () => {
    setIsWatching(!isWatching);
  };

  const formatTimeAgo = (date: Date) => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    let interval = Math.floor(seconds / 31536000);
    if (interval > 1) return `${interval} years ago`;
    interval = Math.floor(seconds / 2592000);
    if (interval > 1) return `${interval} months ago`;
    interval = Math.floor(seconds / 86400);
    if (interval > 1) return `${interval} days ago`;
    interval = Math.floor(seconds / 3600);
    if (interval > 1) return `${interval} hours ago`;
    interval = Math.floor(seconds / 60);
    if (interval > 1) return `${interval} minutes ago`;
    return `${Math.floor(seconds)} seconds ago`;
  };

  const handleMoveCard = (targetListId: string, position: number) => {
    setSelectedListId(targetListId);
    onSave(editedText.trim(), targetListId, description, savedComments);
    onClose();
  };

  return createPortal(
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <button className="modal-close-button" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          <div className="left-panel">
            <div className="card-list-dropdown" onClick={() => setShowMoveModal(true)}>
              <span className="dropdown-title">{allLists.find(list => list.id === selectedListId)?.title || 'Select List'}</span>
              <img src="/src/assets/icons/down.png" alt="dropdown arrow" className="dropdown-arrow" />
            </div>
            <h2 className="card-title-modal">
              {isEditingTitle ? (
                <input
                  ref={titleInputRef}
                  className="saved-description"
                  value={editedText}
                  onChange={(e) => setEditedText(e.target.value)}
                  onBlur={handleTitleSave}
                  onKeyDown={(e) => e.key === 'Enter' && handleTitleSave()}
                />
              ) : (
                <div onClick={() => setIsEditingTitle(true)}>{editedText}</div>
              )}
            </h2>
            <div className="card-options">
              <Button>+ Add</Button>
              <Button>Labels</Button>
              <Button>Dates</Button>
              <Button>Checklist</Button>
              <Button>Members</Button>
            </div>
            <div className="card-description">
              <div className="description-header">
                <h3>Description</h3>
                {!isDescriptionEditing && description && (
                  <button className="edit-button" onClick={() => setIsDescriptionEditing(true)}>Edit</button>
                )}
              </div>
              {isDescriptionEditing || !description ? (
                <>
                  <textarea
                    ref={descriptionRef}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Add a more detailed description..."
                  />
                  <div className="description-actions">
                    <Button className="save-button" onClick={handleDescriptionSave}>Save</Button>
                    <button className="cancel-button" onClick={handleDescriptionCancel}>Cancel</button>
                    <a href="#" className="formatting-help-link">Formatting help</a>
                  </div>
                </>
              ) : (
                <div className="saved-description" onClick={() => setIsDescriptionEditing(true)}>
                  {description}
                </div>
              )}
            </div>
          </div>
          <div className="right-panel">
            <div className="comments-section">
              <div className="comments-header">
                <h3>Comments and activity</h3>
                <button className="show-details-button">Show details</button>
              </div>
              <div className="comment-input-container">
                <textarea
                  value={comment}
                  onChange={handleCommentChange}
                  placeholder="Write a comment..."
                />
                {isCommentEditing && (
                  <div className="comment-actions">
                    <Button className="save-button" onClick={handleCommentSave}>Save</Button>
                    <label>
                      <input type="checkbox" checked={isWatching} onChange={handleToggleWatch} />
                      Watch
                    </label>
                  </div>
                )}
              </div>
              <div className="comments-activity-scroll-container">
                <div className="activity-feed">
                  {savedComments.map((savedComment) => (
                    <div key={savedComment.id} className="activity-item">
                      <div className="user-avatar">U</div>
                      <div className="activity-info">
                        <div className="comment-meta">
                          <span className="comment-author">
                            <strong>{savedComment.author}</strong>
                          </span>
                          <span className="activity-time">{formatTimeAgo(savedComment.time)}</span>
                        </div>
                        {editingCommentId === savedComment.id ? (
                          <>
                            <textarea
                              className="edit-comment-textarea"
                              value={editedCommentText}
                              onChange={(e) => setEditedCommentText(e.target.value)}
                            />
                            <div className="edit-comment-actions">
                              <Button className="save-button" onClick={() => handleSaveEditedComment(savedComment.id)}>Save</Button>
                              <button className="cancel-button" onClick={handleCancelEdit}>Cancel</button>
                            </div>
                          </>
                        ) : (
                          <>
                            <p className="comment-text-content">{savedComment.text}</p>
                            <div className="comment-actions-links">
                              <button onClick={() => handleEditComment(savedComment)}>Edit</button>
                              <span className="divider">·</span>
                              <button onClick={() => handleDeleteComment(savedComment.id)}>Delete</button>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="card-action-log">
                <span className="action-text">
                  <strong>User</strong> added this card to {allLists.find(list => list.id === card.listId)?.title}
                </span>
                <span className="action-time">Just now</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      {showMoveModal && (
        <MoveCardModal
          onClose={() => setShowMoveModal(false)}
          onMove={handleMoveCard}
          allLists={allLists}
          currentListId={card.listId}
          currentPosition={0} // Adjust based on your card position logic
        />
      )}
    </div>,
    document.body
  );
};

export default EditCardModal;