'use client';

import { Search, X } from 'lucide-react';

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  onClear?: () => void;
  id?: string;
}

export default function SearchInput({
  value,
  onChange,
  placeholder = 'Search...',
  className = '',
  onClear,
  id,
}: SearchInputProps) {
  const handleClear = () => {
    onChange('');
    if (onClear) onClear();
  };

  return (
    <div
      className={`h-10 px-3.5 rounded-xl border border-[#E2E1EC] bg-white flex items-center gap-2.5 focus-within:border-[#4E45D5] focus-within:ring-1 focus-within:ring-[#4E45D5] transition-colors ${className}`}
    >
      <Search className="w-4 h-4 text-[#9493A8] shrink-0" />
      <input
        type="text"
        id={id}
        value={value}
        autoComplete="off"
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full h-full text-xs text-[#100E26] placeholder-[#9493A8] bg-transparent focus:outline-none"
      />
      {value && (
        <button
          type="button"
          onClick={handleClear}
          className="p-1 rounded-md text-[#9493A8] hover:text-[#100E26] hover:bg-[#F7F7FB] transition-colors shrink-0"
          title="Clear search"
          aria-label="Clear search"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
