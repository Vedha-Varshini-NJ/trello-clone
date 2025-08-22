import React, { useState, useEffect } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import List from '../List/List';
import ArchivedItemsModal from '../ArchivedItemsModal/ArchivedItemsModal';
import Headbar from '../Headbar/Headbar'; // Import Headbar here
import './Board.css';

// Interface for Card data
interface CardData {
  id: string;
  text: string;
  done: boolean;
  listId: string;
  archivedAt?: Date; // Added to support archived cards
}

// Interface for List data
interface ListData {
  id: string;
  title: string;
  collapsed: boolean;
}

interface ArchivedList {
  list: ListData;
  cards: CardData[];
  archivedAt: Date;
}

const Board: React.FC = () => {
  const [lists, setLists] = useState<ListData[]>([]);
  const [cards, setCards] = useState<CardData[]>([]);
  const [archivedCards, setArchivedCards] = useState<(CardData & { archivedAt: Date })[]>([]);
  const [archivedLists, setArchivedLists] = useState<ArchivedList[]>([]);
  const [showArchived, setShowArchived] = useState(false);
  const [isAddingList, setIsAddingList] = useState(false);
  const [newListName, setNewListName] = useState('');

  // Static lists that should always be present
  const getInitialLists = (): ListData[] => [
    { id: 'list-1', title: 'This week', collapsed: false },
    { id: 'list-2', title: 'Today', collapsed: false },
  ];

  // Effect to load data from local storage on component mount
  useEffect(() => {
    try {
      const storedLists = localStorage.getItem('trello-lists');
      const storedCards = localStorage.getItem('trello-cards');
      const storedArchivedCards = localStorage.getItem('trello-archived-cards');
      const storedArchivedLists = localStorage.getItem('trello-archived-lists');

      if (storedLists) {
        setLists(JSON.parse(storedLists));
      } else {
        const initialLists = getInitialLists();
        setLists(initialLists);
        localStorage.setItem('trello-lists', JSON.stringify(initialLists));
      }

      if (storedCards) {
        setCards(JSON.parse(storedCards));
      }

      if (storedArchivedCards) {
        const parsed = JSON.parse(storedArchivedCards);
        setArchivedCards(parsed.map((c: any) => ({ ...c, archivedAt: new Date(c.archivedAt) })));
      }

      if (storedArchivedLists) {
        const parsed = JSON.parse(storedArchivedLists);
        setArchivedLists(parsed.map((al: any) => ({
          ...al,
          archivedAt: new Date(al.archivedAt),
          cards: al.cards.map((c: any) => ({ ...c, archivedAt: new Date(c.archivedAt) })),
        })));
      }
    } catch (error) {
      console.error("Failed to load data from local storage", error);
      const initialLists = getInitialLists();
      setLists(initialLists);
      setCards([]);
      setArchivedCards([]);
      setArchivedLists([]);
    }
  }, []);

  // Save lists
  useEffect(() => {
    if (lists.length > 0) {
      localStorage.setItem('trello-lists', JSON.stringify(lists));
    }
  }, [lists]);

  // Save cards
  useEffect(() => {
    localStorage.setItem('trello-cards', JSON.stringify(cards));
  }, [cards]);

  // Save archived cards
  useEffect(() => {
    localStorage.setItem('trello-archived-cards', JSON.stringify(archivedCards));
  }, [archivedCards]);

  // Save archived lists
  useEffect(() => {
    localStorage.setItem('trello-archived-lists', JSON.stringify(archivedLists));
  }, [archivedLists]);

  // Handler for adding a new card
  const addNewCard = (listId: string, text: string) => {
    const newCard: CardData = {
      id: `card-${Date.now()}`,
      text: text,
      done: false,
      listId: listId,
    };
    setCards(prevCards => [...prevCards, newCard]);
  };

  // Handler for toggling a card's done status
  const toggleCardDone = (cardId: string) => {
    setCards(prevCards => 
      prevCards.map(card => 
        card.id === cardId ? { ...card, done: !card.done } : card
      )
    );
  };

  // Handler for archiving a card
  const archiveCard = (cardId: string) => {
    const card = cards.find(c => c.id === cardId);
    if (card) {
      setCards(prev => prev.filter(c => c.id !== cardId));
      setArchivedCards(prev => [...prev, { ...card, archivedAt: new Date() }]);
    }
  };

  // Handler for editing a card's text
  const editCardText = (cardId: string, newText: string) => {
    setCards(prevCards => 
      prevCards.map(card => 
        card.id === cardId ? { ...card, text: newText } : card
      )
    );
  };

  // Handler for moving a card to a different list
  const moveCard = (cardId: string, newListId: string) => {
    setCards(prevCards => 
      prevCards.map(card => 
        card.id === cardId ? { ...card, listId: newListId } : card
      )
    );
  };

  // Handler for reordering cards within a list
  const reorderCard = (dragCardId: string, hoverCardId: string, listId: string) => {
    setCards(prevCards => {
      const listCards = prevCards.filter(card => card.listId === listId);
      const otherCards = prevCards.filter(card => card.listId !== listId);
      
      const dragCardIndex = listCards.findIndex(card => card.id === dragCardId);
      const hoverCardIndex = listCards.findIndex(card => card.id === hoverCardId);
      
      if (dragCardIndex === -1 || hoverCardIndex === -1) {
        return prevCards;
      }
      
      const draggedCard = listCards[dragCardIndex];
      listCards.splice(dragCardIndex, 1);
      listCards.splice(hoverCardIndex, 0, draggedCard);
      
      return [...otherCards, ...listCards];
    });
  };

  // Handler for moving lists
  const moveList = (dragIndex: number, hoverIndex: number) => {
    setLists(prevLists => {
      const newLists = [...prevLists];
      const [removed] = newLists.splice(dragIndex, 1);
      newLists.splice(hoverIndex, 0, removed);
      return newLists;
    });
  };

  // Handler for adding a new list
  const handleAddList = () => {
    if (newListName.trim()) {
      const newList: ListData = { 
        id: `list-${Date.now()}`, 
        title: newListName.trim(), 
        collapsed: false 
      };
      setLists(prevLists => [...prevLists, newList]);
      setNewListName('');
      setIsAddingList(false);
    }
  };

  // Handler for copying a list
  const copyList = (listId: string, newListName: string) => {
    const originalList = lists.find(list => list.id === listId);
    if (!originalList) return;

    const newListId = `list-${Date.now()}`;
    const newList: ListData = {
      id: newListId,
      title: newListName,
      collapsed: false,
    };

    const originalCards = cards.filter(card => card.listId === listId);
    const newCards = originalCards.map(card => ({
      ...card,
      id: `card-${Date.now()}-${Math.random()}`,
      listId: newListId,
    }));

    setLists(prevLists => [...prevLists, newList]);
    setCards(prevCards => [...prevCards, ...newCards]);
  };

  // Handler for archiving a list
  const archiveList = (listId: string) => {
    const theList = lists.find(l => l.id === listId);
    if (theList) {
      const listCards = cards.filter(c => c.listId === listId);
      setLists(prev => prev.filter(l => l.id !== listId));
      setCards(prev => prev.filter(c => c.listId !== listId));
      setArchivedLists(prev => [...prev, { list: theList, cards: listCards, archivedAt: new Date() }]);
    }
  };

  // Handler for archiving all cards in a list
  const archiveAllCardsInList = (listId: string) => {
    const listCards = cards.filter(c => c.listId === listId).map(c => ({ ...c, archivedAt: new Date() }));
    setCards(prev => prev.filter(c => c.listId !== listId));
    setArchivedCards(prev => [...prev, ...listCards]);
  };

  // Handler for toggling list collapsed state
  const toggleListCollapsed = (listId: string) => {
    setLists(prevLists => 
      prevLists.map(list => 
        list.id === listId ? { ...list, collapsed: !list.collapsed } : list
      )
    );
  };

  // Handler for moving all cards from one list to another
  const handleMoveAllCards = (sourceListId: string, destinationListId: string) => {
    setCards(prevCards => 
      prevCards.map(card => 
        card.listId === sourceListId 
          ? { ...card, listId: destinationListId }
          : card
      )
    );
  };

  // Handler for moving a list before another list
  const handleMoveList = (sourceListId: string, destinationListId: string) => {
    const sourceIndex = lists.findIndex(list => list.id === sourceListId);
    const destinationIndex = lists.findIndex(list => list.id === destinationListId);
    
    if (sourceIndex === -1 || destinationIndex === -1) return;
    
    setLists(prevLists => {
      const newLists = [...prevLists];
      const [movedList] = newLists.splice(sourceIndex, 1);
      newLists.splice(destinationIndex, 0, movedList);
      return newLists;
    });
  };

  const restoreCards = (cardIds: string[]) => {
    const toRestore = archivedCards.filter(c => cardIds.includes(c.id)).map(({ archivedAt, ...card }) => card);
    setArchivedCards(prev => prev.filter(c => !cardIds.includes(c.id)));
    setCards(prev => [...prev, ...toRestore]);
  };

  const deleteCards = (cardIds: string[]) => {
    setArchivedCards(prev => prev.filter(c => !cardIds.includes(c.id)));
  };

  const restoreLists = (listIds: string[]) => {
    const toRestore = archivedLists.filter(al => listIds.includes(al.list.id));
    toRestore.forEach(al => {
      setLists(prev => [...prev, al.list]);
      setCards(prev => [...prev, ...al.cards.map(({ archivedAt, ...card }) => card || card)]);
    });
    setArchivedLists(prev => prev.filter(al => !listIds.includes(al.list.id)));
  };

  const deleteLists = (listIds: string[]) => {
    setArchivedLists(prev => prev.filter(al => !listIds.includes(al.list.id)));
  };

  const handleShowArchived = () => {
    setShowArchived(true);
  };

  return (
    <DndProvider backend={HTML5Backend}>
      <Headbar onShowArchived={handleShowArchived} /> {/* Move Headbar here to receive the prop */}
      <div className="board">
        {lists.map((list, index) => (
          <List
            key={list.id}
            list={list}
            index={index}
            cards={cards.filter(card => card.listId === list.id)}
            allLists={lists}
            addNewCard={addNewCard}
            toggleCardDone={toggleCardDone}
            archiveCard={archiveCard}
            editCardText={editCardText}
            moveCard={moveCard}
            reorderCard={reorderCard}
            moveList={moveList}
            copyList={copyList}
            archiveList={archiveList}
            archiveAllCardsInList={archiveAllCardsInList}
            toggleCollapsed={toggleListCollapsed}
            onMoveAllCards={handleMoveAllCards}
            onMoveList={handleMoveList}
          />
        ))}
        <div className="add-list-container">
          {isAddingList ? (
            <div className="add-list-form">
              <input
                type="text"
                className="add-list-input"
                placeholder="Enter list name..."
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleAddList();
                  } else if (e.key === 'Escape') {
                    setIsAddingList(false);
                    setNewListName('');
                  }
                }}
                onBlur={() => {
                  if (!newListName.trim()) {
                    setIsAddingList(false);
                  }
                }}
                autoFocus
              />
              <div className="add-list-actions">
                <button className="add-list-button" onClick={handleAddList}>Add list</button>
                <span className="close-icon" onClick={() => {
                  setIsAddingList(false);
                  setNewListName('');
                }}>&#x2715;</span>
              </div>
            </div>
          ) : (
            <div className="add-list-button-text" onClick={() => setIsAddingList(true)}>
              <span>+ Add another list</span>
            </div>
          )}
        </div>
      </div>
      {showArchived && (
        <ArchivedItemsModal
          archivedCards={archivedCards}
          archivedLists={archivedLists}
          onRestoreCards={restoreCards}
          onDeleteCards={deleteCards}
          onRestoreLists={restoreLists}
          onDeleteLists={deleteLists}
          onClose={() => setShowArchived(false)}
        />
      )}
    </DndProvider>
  );
};

export default Board;