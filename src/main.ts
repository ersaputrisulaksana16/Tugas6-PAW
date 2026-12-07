import './style.css';
import { initUI } from './ui';

const appRoot = document.querySelector<HTMLDivElement>('#app');

if (appRoot) {
  initUI(appRoot);
}
