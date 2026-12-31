import { createRoot } from 'react-dom/client';
import { suggestions } from '../../src/data/suggestions';
import '../../src/styles/tokens.css';
import { regions } from '../content';
import { problemsIn } from '../lib/entries';
import { Book } from './Book';
import './book.css';
import './fonts.css';

const problems = problemsIn(regions, suggestions);
if (problems.length > 0) throw new Error(`The book and the research don't match:\n${problems.join('\n')}`);

createRoot(document.getElementById('root')!).render(<Book />);
