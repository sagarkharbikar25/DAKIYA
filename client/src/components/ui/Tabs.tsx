import React from 'react';

export interface TabItem<T extends string = string> {
  id: T;
  label: string;
  count?: number;
}

interface TabsProps<T extends string = string> {
  items: TabItem<T>[];
  activeId: T;
  onChange: (id: T) => void;
  className?: string;
}

export function Tabs<T extends string = string>({
  items,
  activeId,
  onChange,
  className = '',
}: TabsProps<T>) {
  return (
    <div className={`flex items-center gap-6 border-b border-postal ${className}`}>
      {items.map((tab) => {
        const isActive = tab.id === activeId;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`pb-2.5 pt-1 text-xs font-mono tracking-wider uppercase transition-all relative flex items-center gap-1.5 cursor-pointer ${
              isActive
                ? 'text-turmeric font-semibold'
                : 'text-muted hover:text-ghost'
            }`}
          >
            <span>{tab.label}</span>
            {typeof tab.count === 'number' && (
              <span
                className={`text-[10px] tabular-nums px-1.5 py-0.2 rounded font-mono ${
                  isActive ? 'bg-turmeric/15 text-turmeric' : 'text-faint'
                }`}
              >
                {tab.count}
              </span>
            )}
            {/* Underline indicator */}
            {isActive && (
              <span className="absolute bottom-0 inset-x-0 h-0.5 bg-turmeric rounded-full" />
            )}
          </button>
        );
      })}
    </div>
  );
}

