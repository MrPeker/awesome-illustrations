import { STYLE_CHOICES, type StyleChoice } from '@/data/styles';

interface Props {
  activeId?: string;
  onPick: (choice: StyleChoice) => void;
}

export function StylePicker({ activeId, onPick }: Props) {
  return (
    <div role="group" aria-label="Pick a style" className="style-picker">
      {STYLE_CHOICES.map((choice) => (
        <button
          key={choice.id}
          type="button"
          aria-pressed={choice.id === activeId}
          onClick={() => onPick(choice)}
          className="style-panel"
          data-style={choice.id}
          style={{ background: choice.color }}
        >
          <span className="display text-xl md:text-2xl lg:text-3xl">{choice.label}</span>
          <img src={choice.image} alt="" draggable={false} />
        </button>
      ))}
    </div>
  );
}
