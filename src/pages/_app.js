import '../styles/line.css';
import { LangProvider } from '../line/i18n';

export default function App({ Component, pageProps }) {
  return <LangProvider><Component {...pageProps} /></LangProvider>;
}
