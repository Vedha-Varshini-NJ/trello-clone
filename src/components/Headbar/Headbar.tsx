import React, { useState } from 'react';
import { Layout, Button, Tooltip, Input, Dropdown, Avatar, Popover } from 'antd';
import type { MenuProps } from 'antd';
import {
  RocketOutlined,
  StarOutlined,
  UsergroupAddOutlined,
  ThunderboltOutlined,
  EllipsisOutlined,
  UserAddOutlined,
  DownOutlined,
  MenuOutlined,
} from '@ant-design/icons';
import './Headbar.css';
import MoreMenu from './MoreMenu';

interface HeadbarProps {
  onShowArchived: () => void;
}

const Headbar: React.FC<HeadbarProps> = ({ onShowArchived }) => {
  const [title, setTitle] = useState('Trello');

  const items: MenuProps['items'] = [
    { label: 'Board Options', key: '1' },
    { label: 'Settings', key: '2' },
  ];

  return (
    <Layout.Header className="headbar">
      <div className="headbar__section headbar__section--left">
        <Input
          className="headbar__title-input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <Dropdown menu={{ items }} trigger={['click']}>
          <Button className="headbar__button">
            <DownOutlined />
          </Button>
        </Dropdown>
      </div>
      <div className="headbar__section headbar__section--right">
        <Popover content={<div>User Profile Popover</div>} trigger="click">
          <Avatar
            style={{ backgroundColor: '#f56a00', cursor: 'pointer' }}
            size="default"
          >
            W
          </Avatar>
        </Popover>
        <Tooltip title="Power-ups">
          <Button className="headbar__button" icon={<RocketOutlined />} />
        </Tooltip>
        <Tooltip title="Automations">
          <Button className="headbar__button" icon={<ThunderboltOutlined />} />
        </Tooltip>
        <Tooltip title="Filter cards">
          <Button className="headbar__button" icon={<MenuOutlined />} />
        </Tooltip>
        <Tooltip title="Star this board">
          <Button className="headbar__button" icon={<StarOutlined />} />
        </Tooltip>
        <Tooltip title="Change visibility">
          <Button className="headbar__button" icon={<UsergroupAddOutlined />} />
        </Tooltip>
        <Tooltip title="Share this board">
          <Button className="headbar__button headbar__button--share" icon={<UserAddOutlined />}>
            Share
          </Button>
        </Tooltip>
        {/* More Options Dropdown */}
        <Dropdown
          overlay={<MoreMenu onShowArchived={onShowArchived} />}
          trigger={['click']}
          placement="bottomRight"
        >
          <Button className="headbar__button" icon={<EllipsisOutlined />} />
        </Dropdown>
      </div>
    </Layout.Header>
  );
};

export default Headbar;