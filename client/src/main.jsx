// Puts the React app on the page.
import { createRoot } from 'react-dom/client';
import '@fontsource/michroma';
import '@fontsource-variable/public-sans';
import App from './App.jsx';
import './style.css';

createRoot(document.getElementById('root')).render(<App />);
