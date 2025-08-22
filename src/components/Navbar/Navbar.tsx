import React from 'react';
import { Layout, Input, Button, Tooltip, Avatar, Popover } from 'antd';
import { AppstoreOutlined, SearchOutlined, BellOutlined, QuestionCircleOutlined } from '@ant-design/icons';
import './Navbar.css';

const Navbar = () => {
  return (
    <Layout.Header className="navbar">
      <div className="navbar__section navbar__section--left">
        <Tooltip title="Workspaces">
          <Button className="navbar__button" icon={<AppstoreOutlined />} />
        </Tooltip>
        <Tooltip title="Go to Home">
          <Button className="navbar__button navbar__button--trello">
            Trello
          </Button>
        </Tooltip>
        <Input
          className="navbar__search"
          placeholder="Search"
          prefix={<SearchOutlined style={{ color: '#a0a6b7' }} />}
        />
      </div>
      <div className="navbar__section navbar__section--right">
        <Button className="navbar__button navbar__button--create">Create</Button>
        <Tooltip title="Notifications">
          <Button className="navbar__button" icon={<BellOutlined />} />
        </Tooltip>
        <Tooltip title="Information">
          <Button className="navbar__button" icon={<QuestionCircleOutlined />} />
        </Tooltip>
        <Popover content={<div>User Profile Popover</div>} trigger="click">
          <Avatar style={{ backgroundColor: '#f56a00', cursor: 'pointer' }} size="default">
            W
          </Avatar>
        </Popover>
      </div>
    </Layout.Header>
  );
};

export default Navbar;