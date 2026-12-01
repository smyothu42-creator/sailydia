import React from 'react';
import {createRoot} from 'react-dom/client';
import BookApp from './BookApp.jsx';

const root=import.meta.hot?.data.root||createRoot(document.getElementById('root'));
if(import.meta.hot)import.meta.hot.data.root=root;
root.render(<BookApp/>);
