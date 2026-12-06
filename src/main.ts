import { startSeekControls } from './features/seek-controls';
import { startTitleToggle } from './features/title-toggle';
import styles from './aher.css?inline';

const style = document.createElement('style');
style.textContent = styles;
document.head.append(style);

startSeekControls();
startTitleToggle();
