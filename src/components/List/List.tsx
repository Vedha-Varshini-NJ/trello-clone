// src/components/List/List.tsx

import React, { useState, useRef } from 'react';
import { useDrop, useDrag } from 'react-dnd';
import Card from '../Card/Card';
import ListMenuModal from '../ListMenuModal/ListMenuModal';
import './List.css';

// Interface for the data of a single card
interface CardData {
    id: string;
    text: string;
    done: boolean;
    listId: string;
}

// Interface for the properties of the List component
interface ListProps {
    list: { id: string; title: string; collapsed: boolean }; // The current list data
    index: number; // The index of the list on the board
    cards: CardData[]; // The cards belonging to this list
    allLists: { id: string; title: string }[]; // All lists on the board
    addNewCard: (listId: string, text: string) => void; // Function to add a new card
    toggleCardDone: (cardId: string) => void; // Function to toggle a card's completion status
    archiveCard: (cardId: string) => void; // Function to archive a single card
    editCardText: (cardId: string, newText: string) => void; // Function to edit a card's text
    moveCard: (cardId: string, newListId: string) => void; // Function to move a card to a new list
    reorderCard: (dragCardId: string, hoverCardId: string, listId: string) => void; // Function to reorder cards within a list
    moveList: (dragIndex: number, hoverIndex: number) => void; // Function to move the entire list
    copyList: (listId: string, newListName: string) => void; // Function to copy a list
    archiveList: (listId: string) => void; // Function to archive an entire list
    archiveAllCardsInList: (listId: string) => void; // Function to archive all cards within a list
    toggleCollapsed: (listId: string) => void; // Function to collapse/expand the list
    onMoveAllCards: (sourceListId: string, destinationListId: string) => void; // New prop for moving all cards
    onMoveList: (sourceListId: string, destinationListId: string) => void; // New prop for moving the list
}

// The main component for a single list
const List: React.FC<ListProps> = ({
    list,
    index,
    cards,
    allLists,
    addNewCard,
    toggleCardDone,
    archiveCard,
    editCardText,
    moveCard,
    reorderCard,
    moveList,
    copyList,
    archiveList,
    archiveAllCardsInList,
    toggleCollapsed,
    onMoveAllCards,
    onMoveList,
}) => {
    const [isAddingCard, setIsAddingCard] = useState(false);
    const [newCardText, setNewCardText] = useState('');
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const addCardInputRef = useRef<HTMLTextAreaElement>(null);

    // React-DnD setup for the list
    const [{ isDragging: isListDragging }, dragRef] = useDrag({
        type: 'LIST',
        item: { id: list.id, index },
        collect: (monitor) => ({
            isDragging: monitor.isDragging(),
        }),
    });

    const [, dropRef] = useDrop({
        accept: 'LIST',
        hover(item: { id: string; index: number }) {
            if (item.id === list.id) {
                return;
            }
            if (item.index !== index) {
                moveList(item.index, index);
                item.index = index;
            }
        },
    });

    // React-DnD setup for dropping cards into the list
    const [, cardDropRef] = useDrop({
        accept: 'CARD',
        hover(item: { id: string; listId: string }) {
            if (item.listId !== list.id) {
                moveCard(item.id, list.id);
                item.listId = list.id;
            }
        },
    });

    // Handle adding a new card
    const handleAddCard = () => {
        if (newCardText.trim()) {
            addNewCard(list.id, newCardText.trim());
            setNewCardText('');
            // Keep focus on the input for continuous card adding
            setTimeout(() => {
                addCardInputRef.current?.focus();
            }, 0);
        }
    };

    // Handle pressing Enter to add a card
    const handleInputKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            handleAddCard();
        } else if (event.key === 'Escape') {
            setIsAddingCard(false);
            setNewCardText('');
        }
    };

    // Handle input blur - only close if no text
    const handleInputBlur = () => {
        if (!newCardText.trim()) {
            setIsAddingCard(false);
        }
    };

    // Corrected ref function to handle type mismatch
    const ref = (node: HTMLDivElement | null) => {
        dragRef(node);
        dropRef(node);
    };

    return (
        <div
            ref={ref}
            className={`list-container ${isListDragging ? 'list-container--dragging' : ''} ${list.collapsed ? 'list-container--collapsed' : ''}`}
            style={{ opacity: isListDragging ? 0.5 : 1 }}
        >
            <div className="list__header" onClick={() => toggleCollapsed(list.id)}>
                <h3 className="list__title">{list.title}</h3>
                <div className="list__options" onClick={(e) => { 
                    e.stopPropagation(); 
                    setIsMenuOpen(true); 
                }}>
                    <span className="card-count">{cards.length}</span>
                    <i className="fas fa-ellipsis-h"></i>
                </div>
            </div>

            {!list.collapsed && (
                <>
                    <div className="list__cards" ref={cardDropRef}>
                        {cards.map((card, cardIndex) => (
                            <Card
                                key={card.id}
                                card={card}
                                cardIndex={cardIndex}
                                listId={list.id}
                                allLists={allLists}
                                editCardText={editCardText}
                                toggleCardDone={toggleCardDone}
                                archiveCard={archiveCard}
                                reorderCard={reorderCard}
                                moveCard={moveCard}
                            />
                        ))}
                    </div>
                    <div className="list__footer">
                        {isAddingCard ? (
                            <div className="add-card-form">
                                <textarea
                                    ref={addCardInputRef}
                                    className="add-card-textarea"
                                    placeholder="Enter a title for this card..."
                                    value={newCardText}
                                    onChange={(e) => setNewCardText(e.target.value)}
                                    onKeyDown={handleInputKeyDown}
                                    onBlur={handleInputBlur}
                                    autoFocus
                                />
                                <div className="add-card-actions">
                                    <button 
                                        className="add-card-button" 
                                        onMouseDown={(e) => {
                                            e.preventDefault(); // Prevent blur
                                            handleAddCard();
                                        }}
                                    >
                                        Add card
                                    </button>
                                    <span 
                                        className="close-icon" 
                                        onClick={() => {
                                            setIsAddingCard(false);
                                            setNewCardText('');
                                        }}
                                    >
                                        &#x2715;
                                    </span>
                                </div>
                            </div>
                        ) : (
                            <button 
                                className="add-card-button--empty" 
                                onClick={() => setIsAddingCard(true)}
                            >
                                 Add a card
                            </button>
                        )}
                    </div>
                </>
            )}

            {isMenuOpen && (
                <ListMenuModal
                    list={list}
                    allLists={allLists}
                    onClose={() => setIsMenuOpen(false)}
                    onCopyList={copyList}
                    onArchiveList={archiveList}
                    onArchiveAllCards={archiveAllCardsInList}
                    onMoveAllCards={onMoveAllCards}
                    onMoveList={onMoveList}
                />
            )}
        </div>
    );
};

export default List;