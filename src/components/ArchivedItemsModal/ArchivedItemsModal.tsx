import React, { useState } from 'react';
import { Modal, Input, Button, Checkbox, List as AntdList } from 'antd';
import { DeleteOutlined } from '@ant-design/icons';
import './ArchivedItemsModal.css';

interface CardData {
  id: string;
  text: string;
  done: boolean;
  listId: string;
  archivedAt?: Date;
}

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

interface ArchivedItemsModalProps {
  archivedCards: (CardData & { archivedAt: Date })[];
  archivedLists: ArchivedList[];
  onRestoreCards: (cardIds: string[]) => void;
  onDeleteCards: (cardIds: string[]) => void;
  onRestoreLists: (listIds: string[]) => void;
  onDeleteLists: (listIds: string[]) => void;
  onClose: () => void;
}

const ArchivedItemsModal: React.FC<ArchivedItemsModalProps> = ({
  archivedCards,
  archivedLists,
  onRestoreCards,
  onDeleteCards,
  onRestoreLists,
  onDeleteLists,
  onClose,
}) => {
  const [view, setView] = useState<'cards' | 'lists'>('cards');
  const [search, setSearch] = useState('');
  const [selectedCards, setSelectedCards] = useState<string[]>([]);
  const [selectedLists, setSelectedLists] = useState<string[]>([]);

  const filteredCards = archivedCards
    .filter(card => card.text.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => b.archivedAt.getTime() - a.archivedAt.getTime());

  const filteredLists = archivedLists
    .filter(al => al.list.title.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => b.archivedAt.getTime() - a.archivedAt.getTime());

  const today = new Date();
  const sevenDaysAgo = new Date(today);
  sevenDaysAgo.setDate(today.getDate() - 7);

  const past7DaysLists = filteredLists.filter(al => al.archivedAt >= sevenDaysAgo);
  const olderLists = filteredLists.filter(al => al.archivedAt < sevenDaysAgo);

  const toggleCardSelect = (id: string) => {
    setSelectedCards(prev =>
      prev.includes(id) ? prev.filter(sid => sid !== id) : [...prev, id]
    );
  };

  const toggleListSelect = (id: string) => {
    setSelectedLists(prev =>
      prev.includes(id) ? prev.filter(sid => sid !== id) : [...prev, id]
    );
  };

  const handleRestoreCards = (ids: string[]) => {
    onRestoreCards(ids);
    setSelectedCards(prev => prev.filter(id => !ids.includes(id)));
  };

  const handleDeleteCards = (ids: string[]) => {
    onDeleteCards(ids);
    setSelectedCards(prev => prev.filter(id => !ids.includes(id)));
  };

  const handleRestoreLists = (ids: string[]) => {
    onRestoreLists(ids);
    setSelectedLists(prev => prev.filter(id => !ids.includes(id)));
  };

  const handleDeleteLists = (ids: string[]) => {
    onDeleteLists(ids);
    setSelectedLists(prev => prev.filter(id => !ids.includes(id)));
  };

  return (
    <Modal
      visible={true}
      onCancel={onClose}
      footer={null}
      title="Archived Items"
      width={400}
      className="archived-modal"
    >
      <Input
        placeholder="Search archive..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        style={{ marginBottom: 16 }}
      />
      <Button
        type="link"
        onClick={() => setView(view === 'cards' ? 'lists' : 'cards')}
        style={{ marginBottom: 16 }}
      >
        Switch to {view === 'cards' ? 'lists' : 'cards'}
      </Button>

      {view === 'cards' ? (
        <>
          <AntdList
            dataSource={filteredCards}
            renderItem={card => (
              <AntdList.Item
                className={`archived-item ${selectedCards.includes(card.id) ? 'selected' : ''}`}
              >
                <Checkbox
                  checked={selectedCards.includes(card.id)}
                  onChange={() => toggleCardSelect(card.id)}
                  className="circle-checkbox"
                />
                <span className="item-text">{card.text}</span>
                <a className="action-link" onClick={() => handleRestoreCards([card.id])}>Restore</a>
                <DeleteOutlined className="action-icon" onClick={() => handleDeleteCards([card.id])} />
              </AntdList.Item>
            )}
          />
          {selectedCards.length > 0 && (
            <div className="bulk-actions">
              <Button onClick={() => handleRestoreCards(selectedCards)}>Restore selected</Button>
              <Button danger onClick={() => handleDeleteCards(selectedCards)}>Delete selected</Button>
            </div>
          )}
        </>
      ) : (
        <>
          {past7DaysLists.length > 0 && (
            <>
              <h4>Past 7 days</h4>
              <AntdList
                dataSource={past7DaysLists}
                renderItem={al => (
                  <AntdList.Item
                    className={`archived-item ${selectedLists.includes(al.list.id) ? 'selected' : ''}`}
                  >
                    <Checkbox
                      checked={selectedLists.includes(al.list.id)}
                      onChange={() => toggleListSelect(al.list.id)}
                    />
                    <span className="item-text">{al.list.title}</span>
                    <div className="list-actions">
                      <a className="action-link" onClick={() => handleRestoreLists([al.list.id])}>Restore</a> • 
                      <a className="action-link" onClick={() => handleDeleteLists([al.list.id])}>Delete</a>
                    </div>
                  </AntdList.Item>
                )}
              />
            </>
          )}
          {olderLists.length > 0 && (
            <>
              <h4>Older</h4>
              <AntdList
                dataSource={olderLists}
                renderItem={al => (
                  <AntdList.Item
                    className={`archived-item ${selectedLists.includes(al.list.id) ? 'selected' : ''}`}
                  >
                    <Checkbox
                      checked={selectedLists.includes(al.list.id)}
                      onChange={() => toggleListSelect(al.list.id)}
                    />
                    <span className="item-text">{al.list.title}</span>
                    <div className="list-actions">
                      <a className="action-link" onClick={() => handleRestoreLists([al.list.id])}>Restore</a> • 
                      <a className="action-link" onClick={() => handleDeleteLists([al.list.id])}>Delete</a>
                    </div>
                  </AntdList.Item>
                )}
              />
            </>
          )}
          {selectedLists.length > 0 && (
            <div className="bulk-actions">
              <Button onClick={() => handleRestoreLists(selectedLists)}>Restore selected</Button>
              <Button danger onClick={() => handleDeleteLists(selectedLists)}>Delete selected</Button>
            </div>
          )}
        </>
      )}
    </Modal>
  );
};

export default ArchivedItemsModal;