import type { Suggestion } from '../../data/suggestions';

interface SuggestionListProps {
  stopName: string;
  suggestions: Suggestion[];
  /** What the button does, such as 'Add' or 'Choose'. */
  action: string;
  onPick: (suggestion: Suggestion) => void;
}

export function SuggestionList({ stopName, suggestions, action, onPick }: SuggestionListProps) {
  if (!suggestions.length) return null;
  return (
    <section aria-label={`Suggestions for ${stopName}`}>
      <h3>Suggestions for {stopName}</h3>
      <ul className="rows suggestion-list">
        {suggestions.map((item) => (
          <li key={item.name} className="idea">
            <div className="suggestion-text">
              <span className="idea-name">{item.name}</span>
              <span className="sub">{[item.note, item.price].filter(Boolean).join(' ')}</span>
              {item.link && <a href={item.link} target="_blank" rel="noreferrer" aria-label={`More about ${item.name}`}>More info</a>}
            </div>
            <button type="button" className="btn" aria-label={`${action} ${item.name}`} onClick={() => onPick(item)}>{action}</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
