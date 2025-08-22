import React from 'react';
import { Menu } from 'antd';
import type { MenuProps } from 'antd';
import {
  ShareAltOutlined,
  InfoCircleOutlined,
  ContainerOutlined,
  SettingOutlined,
  EyeOutlined,
  PrinterOutlined,
  CopyOutlined,
  CloseCircleOutlined,
} from '@ant-design/icons';
import './Headbar.css';

type MenuItem = Required<MenuProps>['items'][number];

function getItem(
  label: React.ReactNode,
  key: React.Key,
  icon?: React.ReactNode,
  children?: MenuItem[],
  type?: 'group',
): MenuItem {
  return {
    key,
    icon,
    children,
    label,
    type,
  } as MenuItem;
}

interface MoreMenuProps {
  onShowArchived: () => void;
}

const MoreMenu: React.FC<MoreMenuProps> = ({ onShowArchived }) => {
  console.log('onShowArchived prop:', onShowArchived); // Debug log
  const menuItems: MenuItem[] = [
    getItem('Share', 'share', <ShareAltOutlined />),
    getItem('About this board', 'about', <InfoCircleOutlined />),
    getItem('Archived items', 'archived', <ContainerOutlined />),
    { type: 'divider' },
    getItem('Settings', 'settings', <SettingOutlined />),
    getItem('Watch', 'watch', <EyeOutlined />),
    getItem('Print and export', 'print-export', <PrinterOutlined />),
    getItem('Copy board', 'copy-board', <CopyOutlined />),
    getItem('Close board', 'close-board', <CloseCircleOutlined />),
  ];

  return (
    <Menu
      onClick={({ key }) => {
        if (key === 'archived') {
          onShowArchived();
        }
      }}
      style={{ width: 300, backgroundColor: '#2d334e' }}
      items={menuItems}
    />
  );
};

export default MoreMenu;