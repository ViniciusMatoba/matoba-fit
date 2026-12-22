import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { iniciarAtualizacaoAutomatica } from './atualizacao';
import '@fontsource-variable/outfit';
import './index.css';

if (import.meta.env.PROD) iniciarAtualizacaoAutomatica();

createRoot(document.getElementById('root')).render(<App />);
