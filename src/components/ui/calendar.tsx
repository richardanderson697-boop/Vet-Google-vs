import * as React from 'react';
import { cn } from '@/lib/utils';

export interface CalendarProps {
  mode?: 'single';
  selected?: Date;
  onSelect?: (date: Date | undefined) => void;
  disabled?: (date: Date) => boolean;
  className?: string;
  initialFocus?: boolean;
}

export function Calendar({ selected, onSelect, className }: CalendarProps) {
  const [val, setVal] = React.useState<string>(
    selected ? selected.toISOString().split('T')[0] : new Date().toISOString().split('T')[0]
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const d = e.target.value ? new Date(e.target.value) : undefined;
    setVal(e.target.value);
    if (onSelect) onSelect(d);
  };

  return (
    <div className={cn('p-3 bg-white rounded-md border shadow-sm', className)}>
      <input
        type="date"
        value={val}
        onChange={handleChange}
        className="w-full p-2 border rounded text-sm focus:outline-none focus:ring-2 focus:ring-primary"
      />
    </div>
  );
}
