'use client';

import { useState, useCallback, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SearchBarProps {
  onSearch?: (query: string) => void;
  placeholder?: string;
}

export default function SearchBar({
  onSearch,
  placeholder = 'Search videos...',
}: SearchBarProps) {
  const [value, setValue] = useState('');
  const [debounceTimer, setDebounceTimer] = useState<NodeJS.Timeout | null>(null);

  const handleSearch = useCallback(
    (query: string) => { onSearch?.(query); },
    [onSearch]
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setValue(newValue);
    if (debounceTimer) clearTimeout(debounceTimer);
    const timer = setTimeout(() => handleSearch(newValue), 300);
    setDebounceTimer(timer);
  };

  const handleClear = () => {
    setValue('');
    if (debounceTimer) clearTimeout(debounceTimer);
    handleSearch('');
  };

  useEffect(() => {
    return () => { if (debounceTimer) clearTimeout(debounceTimer); };
  }, [debounceTimer]);

  return (
    <div className="relative w-full max-w-md">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-uber-muted pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={handleInputChange}
        placeholder={placeholder}
        className={cn(
          'w-full h-10 bg-white border border-black rounded-md pl-10 pr-3 text-[14px] text-black',
          'placeholder:text-uber-muted transition-all duration-150',
          'focus:outline-none focus:ring-2 focus:ring-black/20',
          value && 'pr-10'
        )}
      />
      {value && (
        <button
          onClick={handleClear}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-uber-muted hover:text-black transition-colors"
          aria-label="Clear search"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
