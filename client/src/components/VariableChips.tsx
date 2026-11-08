import React from 'react';
import { Tag } from 'lucide-react';

interface VariableChipsProps {
  onInsert: (variableText: string) => void;
}

const CHIPS = [
  { label: 'First Name', val: '{{first_name|Sir/Madam}}' },
  { label: 'Full Name', val: '{{name}}' },
  { label: 'Company', val: '{{company|your company}}' },
  { label: 'Role', val: '{{role|Software Engineer}}' },
  { label: 'My Name', val: '{{my_name}}' },
  { label: 'My Phone', val: '{{my_phone}}' },
  { label: 'My GitHub', val: '{{my_github}}' },
  { label: 'My LinkedIn', val: '{{my_linkedin}}' },
  { label: 'My Portfolio', val: '{{my_portfolio}}' },
];

export const VariableChips: React.FC<VariableChipsProps> = ({ onInsert }) => {
  return (
    <div className="flex flex-wrap items-center gap-1.5 py-1.5">
      <div className="flex items-center gap-1.5 text-[10px] text-muted mr-1 font-mono uppercase font-semibold">
        <Tag className="w-3 h-3 text-turmeric" />
        <span>Insert Variable:</span>
      </div>
      {CHIPS.map((c) => (
        <button
          key={c.val}
          type="button"
          onClick={() => onInsert(c.val)}
          className="px-2.5 py-1 rounded-lg bg-surface-raised border border-white/10 text-[11px] font-mono text-ghost/90 hover:text-turmeric hover:border-turmeric/40 hover:bg-turmeric/[0.05] transition-all cursor-pointer shadow-sm"
          title={`Insert ${c.val}`}
        >
          {c.label}
        </button>
      ))}
    </div>
  );
};
