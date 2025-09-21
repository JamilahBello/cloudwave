import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import {App as AntdApp } from 'antd';

import Routes from './pages';

import './_index.scss';

createRoot(document.getElementById('root')!).render(
  <AntdApp>
    <StrictMode>
      <Routes />
    </StrictMode>
  </AntdApp>
);
