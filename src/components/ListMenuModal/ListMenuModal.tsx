// src/components/ListMenuModal/ListMenuModal.tsx

import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Button, Input } from 'antd';
import {
    CloseOutlined,
    DeleteOutlined,
    FileAddOutlined,
    ShareAltOutlined,
    CopyOutlined,
    HistoryOutlined,
    CloudUploadOutlined,
    LockOutlined,
    CloudDownloadOutlined,
    CloudOutlined,
    MenuOutlined,
    CloseCircleOutlined,
    ArrowLeftOutlined,
} from '@ant-design/icons';
import './ListMenuModal.css';

// Interface for the data of a single list
interface ListData {
    id: string;
    title: string;
}

// Props for the ListMenuModal component
interface ListMenuModalProps {
    list: ListData; // The current list for which the menu is open
    allLists: ListData[]; // All lists on the board
    onClose: () => void; // Function to close the modal
    onCopyList: (listId: string, newListName: string) => void; // Function to copy a list with a new name
    onArchiveList: (listId: string) => void; // Function to archive a list
    onArchiveAllCards: (listId: string) => void; // Function to archive all cards in a list
    onMoveAllCards: (sourceListId: string, destinationListId: string) => void; // New function to move all cards
    onMoveList: (sourceListId: string, destinationListId: string) => void; // New function to move the list
}

// The main component for the list menu modal
const ListMenuModal: React.FC<ListMenuModalProps> = ({
    list,
    allLists,
    onClose,
    onCopyList,
    onArchiveList,
    onArchiveAllCards,
    onMoveAllCards,
    onMoveList,
}) => {
    // State to manage which submenu is currently active
    const [activeMenu, setActiveMenu] = useState('main');
    const [newListName, setNewListName] = useState(`${list.title} (Copy)`);

    // Filter out the current list from the list of all lists for the submenus
    const otherLists = allLists.filter((l) => l.id !== list.id);

    // Handler to copy the list after getting the new name
    const handleCopyList = () => {
        onCopyList(list.id, newListName);
        onClose();
    };

    // Handler to archive the list after confirmation
    const handleArchiveList = () => {
        onArchiveList(list.id);
        onClose();
    };

    // Handler to archive all cards in the list after confirmation
    const handleArchiveAllCards = () => {
        onArchiveAllCards(list.id);
        onClose();
    };

    // Handler to move all cards from the current list to a selected destination list
    const handleMoveAllCards = (destinationListId: string) => {
        onMoveAllCards(list.id, destinationListId);
        onClose();
    };

    // Handler to move the current list next to a selected destination list
    const handleMoveList = (destinationListId: string) => {
        onMoveList(list.id, destinationListId);
        onClose();
    };

    // Function to render the main menu
    const renderMainMenu = () => (
        <>
            <div className="menu-section">
                <p className="section-title">Actions</p>
                <Button className="menu-button" icon={<ShareAltOutlined />}>
                    Share
                </Button>
                <Button className="menu-button" icon={<CopyOutlined />} onClick={() => setActiveMenu('copyList')}>
                    Copy list
                </Button>
                <Button className="menu-button" icon={<ArrowLeftOutlined />} onClick={() => setActiveMenu('moveAllCards')}>
                    Move all cards in this list
                </Button>
                <Button className="menu-button" icon={<ArrowLeftOutlined />} onClick={() => setActiveMenu('moveList')}>
                    Move list
                </Button>
            </div>
            <hr />
            <div className="menu-section">
                <p className="section-title">Automation</p>
                <Button className="menu-button" icon={<CloudOutlined />}>
                    Automation
                </Button>
                <Button className="menu-button" icon={<MenuOutlined />}>
                    Every day, sort list by...
                </Button>
                <Button className="menu-button" icon={<MenuOutlined />}>
                    Every Monday, sort list by...
                </Button>
            </div>
            <hr />
            <div className="menu-section">
                <p className="section-title">Archive</p>
                <Button className="menu-button" icon={<DeleteOutlined />} onClick={() => setActiveMenu('confirmArchiveAllCards')}>
                    Archive all cards in this list
                </Button>
                <Button className="menu-button" icon={<LockOutlined />} onClick={() => setActiveMenu('confirmArchiveList')}>
                    Archive this list
                </Button>
            </div>
        </>
    );

    // Function to render the submenu for copying the list
    const renderCopyListMenu = () => (
        <>
            <div className="menu-header">
                <Button className="modal-back-button" icon={<ArrowLeftOutlined />} onClick={() => setActiveMenu('main')} />
                <h3 className="modal-title">Copy list</h3>
                <Button className="modal-close-button" icon={<CloseOutlined />} onClick={onClose} />
            </div>
            <div className="menu-section">
                <p className="section-title">Name for new list:</p>
                <Input
                    className="modal-input"
                    value={newListName}
                    onChange={(e) => setNewListName(e.target.value)}
                    placeholder="Enter new list name"
                />
                <Button className="confirm-button" onClick={handleCopyList}>Create List</Button>
            </div>
        </>
    );

    // Function to render the submenu for moving all cards
    const renderMoveAllCardsMenu = () => (
        <>
            <div className="menu-header">
                <Button className="modal-back-button" icon={<ArrowLeftOutlined />} onClick={() => setActiveMenu('main')} />
                <h3 className="modal-title">Move all cards</h3>
                <Button className="modal-close-button" icon={<CloseOutlined />} onClick={onClose} />
            </div>
            <div className="menu-section">
                <p className="section-title">Select destination list:</p>
                {otherLists.length > 0 ? (
                    otherLists.map((l) => (
                        <Button
                            key={l.id}
                            className="menu-button destination-list-button"
                            onClick={() => handleMoveAllCards(l.id)}
                        >
                            {l.title}
                        </Button>
                    ))
                ) : (
                    <p className="no-lists-message">No other lists to move cards to.</p>
                )}
            </div>
        </>
    );

    // Function to render the submenu for moving the list
    const renderMoveListMenu = () => (
        <>
            <div className="menu-header">
                <Button className="modal-back-button" icon={<ArrowLeftOutlined />} onClick={() => setActiveMenu('main')} />
                <h3 className="modal-title">Move list</h3>
                <Button className="modal-close-button" icon={<CloseOutlined />} onClick={onClose} />
            </div>
            <div className="menu-section">
                <p className="section-title">Move this list before...</p>
                {otherLists.length > 0 ? (
                    otherLists.map((l) => (
                        <Button
                            key={l.id}
                            className="menu-button destination-list-button"
                            onClick={() => handleMoveList(l.id)}
                        >
                            {l.title}
                        </Button>
                    ))
                ) : (
                    <p className="no-lists-message">No other lists to move next to.</p>
                )}
            </div>
        </>
    );

    // Function to render the confirmation dialog for archiving all cards
    const renderConfirmArchiveAllCardsMenu = () => (
        <>
            <div className="menu-header">
                <Button className="modal-back-button" icon={<ArrowLeftOutlined />} onClick={() => setActiveMenu('main')} />
                <h3 className="modal-title">Archive all cards?</h3>
                <Button className="modal-close-button" icon={<CloseOutlined />} onClick={onClose} />
            </div>
            <div className="menu-section confirm-section">
                <p>Are you sure you want to archive all cards in this list?</p>
                <div className="confirm-buttons">
                    <Button className="confirm-button" onClick={handleArchiveAllCards}>Confirm</Button>
                    <Button className="cancel-button" onClick={() => setActiveMenu('main')}>Cancel</Button>
                </div>
            </div>
        </>
    );

    // Function to render the confirmation dialog for archiving the list
    const renderConfirmArchiveListMenu = () => (
        <>
            <div className="menu-header">
                <Button className="modal-back-button" icon={<ArrowLeftOutlined />} onClick={() => setActiveMenu('main')} />
                <h3 className="modal-title">Archive this list?</h3>
                <Button className="modal-close-button" icon={<CloseOutlined />} onClick={onClose} />
            </div>
            <div className="menu-section confirm-section">
                <p>Are you sure you want to archive this entire list?</p>
                <div className="confirm-buttons">
                    <Button className="confirm-button" onClick={handleArchiveList}>Confirm</Button>
                    <Button className="cancel-button" onClick={() => setActiveMenu('main')}>Cancel</Button>
                </div>
            </div>
        </>
    );


    // Render the modal using a portal to the document body
    return createPortal(
        <div className="list-menu-modal-overlay">
            <div className="list-menu-modal-content">
                {activeMenu === 'main' && (
                    <div className="modal-header">
                        <h3 className="modal-title">List Actions</h3>
                        <Button className="modal-close-button" icon={<CloseOutlined />} onClick={onClose} />
                    </div>
                )}
                <div className="modal-body">
                    {/* Conditional rendering based on the active menu state */}
                    {activeMenu === 'main' && renderMainMenu()}
                    {activeMenu === 'copyList' && renderCopyListMenu()}
                    {activeMenu === 'moveAllCards' && renderMoveAllCardsMenu()}
                    {activeMenu === 'moveList' && renderMoveListMenu()}
                    {activeMenu === 'confirmArchiveAllCards' && renderConfirmArchiveAllCardsMenu()}
                    {activeMenu === 'confirmArchiveList' && renderConfirmArchiveListMenu()}
                </div>
            </div>
        </div>,
        document.body
    );
};

export default ListMenuModal;
