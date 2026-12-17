import { AudioMixer, getAudio } from '@apds/audio';
import { createRoot } from 'react-dom/client';
import './styles.css';
(window as unknown as { a: unknown }).a = getAudio();
createRoot(document.getElementById('root') as HTMLElement).render(<AudioMixer />);
