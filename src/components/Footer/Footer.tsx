import React from 'react';
import { Layout, Button } from 'antd';
import { MailOutlined, CalendarOutlined, AppstoreOutlined } from '@ant-design/icons';
import './Footer.css';

const Footer = () => {
  return (
    <Layout.Footer className="footer">
      <div className="footer__section">
        <Button className="footer__button" icon={<MailOutlined />}>
          Inbox
        </Button>
        <Button className="footer__button" icon={<CalendarOutlined />}>
          Planner
        </Button>
        <Button className="footer__button footer__button--active" icon={<AppstoreOutlined />}>
          Board
        </Button>
        <Button className="footer__button">
          Switch boards
        </Button>
      </div>
    </Layout.Footer>
  );
};

export default Footer;