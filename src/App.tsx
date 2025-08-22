// src/App.tsx

import React from 'react';
import { Layout } from 'antd';
import Navbar from './components/Navbar/Navbar';
import Board from './components/Board/Board';
import Footer from './components/Footer/Footer';
import './App.css';

const { Content } = Layout;

const App: React.FC = () => {
  return (
    <Layout style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <Content className="app-content-gradient">
        <Board />
      </Content>
      <Footer />
    </Layout>
  );
};

export default App;
