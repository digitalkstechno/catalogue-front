'use client';

import { useState, useRef, useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Check, Filter } from 'lucide-react';
import { FilterOption } from '@/types';

interface FilterDropdownProps {
  label: string;
  options: FilterOption[];
  selected: string;
  onSelect: (value: string) => void;
  icon?: ReactNode;
  className?: string;
  placeholder?: string;
}

interface MenuPosition {
  top: number;
  left: number;
}

export default function FilterDropdown({
  label,
  options,
  selected,
  onSelect,
  icon,
  className = '',
  placeholder = 'All',
}: FilterDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [menuPos, setMenuPos] = useState<MenuPosition | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(target) &&
        (!menuRef.current || !menuRef.current.contains(target))
      ) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }

    function handleScroll(event: Event) {
      if (menuRef.current && menuRef.current.contains(event.target as Node)) {
        return;
      }
      setIsOpen(false);
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', handleScroll, true);
    window.addEventListener('resize', handleScroll);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('resize', handleScroll);
    };
  }, [isOpen]);

  const handleToggle = () => {
    if (!isOpen && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const menuWidth = 208; // w-52
      const left = Math.max(
        8,
        Math.min(window.innerWidth - menuWidth - 8, rect.right - menuWidth)
      );
      setMenuPos({
        top: rect.bottom + 6,
        left,
      });
    }
    setIsOpen((prev) => !prev);
  };

  const selectedOption = options.find((opt) => opt.value === selected);
  const displayLabel = selectedOption?.label || placeholder;
  const isFiltered = Boolean(selected && selected.toLowerCase() !== 'all');

  return (
    <div className={`relative inline-block text-left ${className}`} ref={dropdownRef}>
      <button
        ref={triggerRef}
        type="button"
        onClick={handleToggle}
        className={`btn-secondary !text-xs ${
          isFiltered
            ? '!border-[#4E45D5] !bg-[#EEF2FF] !text-[#4E45D5]'
            : ''
        }`}
        aria-haspopup="true"
        aria-expanded={isOpen}
      >
        <span className="text-[#64748B] flex items-center">
          {icon || <Filter className="w-4 h-4" />}
        </span>
        <span className="text-[#5A586E]">{label}:</span>
        <span className="font-semibold truncate max-w-[120px]">{displayLabel}</span>
        <ChevronDown
          className={`w-4 h-4 text-[#9493A8] transition-transform duration-150 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen &&
        menuPos &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            style={{
              position: 'fixed',
              top: menuPos.top,
              left: menuPos.left,
            }}
            className="z-[120] w-52 origin-top-right rounded-xl bg-white p-1.5 shadow-lg border border-[#E2E1EC] focus:outline-none animate-in fade-in-50 zoom-in-95 duration-100"
          >
            <div className="px-2 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#9493A8]">
              Filter by {label}
            </div>
            <div className="max-h-60 overflow-y-auto space-y-0.5">
              {options.map((option) => {
                const isSelected = selected === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      onSelect(option.value);
                      setIsOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-sm transition-colors text-left ${
                      isSelected
                        ? 'bg-[#EEF2FF] text-[#4E45D5] font-semibold'
                        : 'text-[#100E26] hover:bg-[#F7F7FB]'
                    }`}
                  >
                    <span className="truncate">{option.label}</span>
                    {isSelected && <Check className="w-4 h-4 text-[#4E45D5] shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
