'use client';

import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Check } from 'lucide-react';

export interface CustomSelectOption {
  label: string;
  value: string;
}

interface CustomSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: (CustomSelectOption | string)[];
  placeholder?: string;
  menuTitle?: string;
  disabled?: boolean;
  align?: 'left' | 'right';
  minMenuWidth?: number;
  triggerClassName?: string;
  chevronClassName?: string;
  ariaLabel?: string;
}

interface MenuPosition {
  top: number;
  left: number;
  width: number;
  openUp: boolean;
}

/**
 * Custom dropdown select matching the FilterDropdown popover style,
 * rendered in a portal so it is never clipped inside overflow tables or drawers.
 */
export default function CustomSelect({
  value,
  onChange,
  options,
  placeholder = 'Select...',
  menuTitle,
  disabled = false,
  align = 'left',
  minMenuWidth = 160,
  triggerClassName = 'h-10 px-3 rounded-lg border border-[#E2E1EC] bg-white text-xs text-[#100E26]',
  chevronClassName = 'w-4 h-4 text-[#9493A8]',
  ariaLabel,
}: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [menuPos, setMenuPos] = useState<MenuPosition | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const normalizedOptions: CustomSelectOption[] = options.map((opt) =>
    typeof opt === 'string' ? { label: opt, value: opt } : opt
  );

  const selectedOption = normalizedOptions.find((opt) => opt.value === value);

  useEffect(() => {
    if (!isOpen) return;

    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (
        triggerRef.current &&
        !triggerRef.current.contains(target) &&
        menuRef.current &&
        !menuRef.current.contains(target)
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
    if (disabled) return;
    if (!isOpen && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const openUp = spaceBelow < 230 && rect.top > spaceBelow;
      const width = Math.max(rect.width, minMenuWidth);
      const left =
        align === 'right'
          ? Math.max(8, rect.right - width)
          : Math.max(8, Math.min(window.innerWidth - width - 8, rect.left));

      setMenuPos({
        top: openUp ? rect.top - 6 : rect.bottom + 6,
        left,
        width,
        openUp,
      });
    }
    setIsOpen((prev) => !prev);
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        onClick={handleToggle}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={ariaLabel}
        className={`inline-flex items-center justify-between gap-2 transition-all cursor-pointer focus:outline-none ${triggerClassName}`}
      >
        <span
          className={`truncate ${
            selectedOption ? '' : 'text-[#9493A8]'
          }`}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={`shrink-0 transition-transform duration-150 ${chevronClassName} ${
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
            role="listbox"
            style={{
              position: 'fixed',
              top: menuPos.top,
              left: menuPos.left,
              width: menuPos.width,
              transform: menuPos.openUp ? 'translateY(-100%)' : undefined,
            }}
            className="z-[120] rounded-xl bg-white p-1.5 shadow-lg border border-[#E2E1EC] focus:outline-none animate-in fade-in-50 zoom-in-95 duration-100"
          >
            {menuTitle && (
              <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#9493A8]">
                {menuTitle}
              </div>
            )}
            <div className="max-h-60 overflow-y-auto space-y-0.5">
              {normalizedOptions.map((option) => {
                const isSelected = value === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onChange(option.value);
                      setIsOpen(false);
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs transition-colors text-left cursor-pointer ${
                      isSelected
                        ? 'bg-[#EEF2FF] text-[#4E45D5] font-semibold'
                        : 'text-[#100E26] hover:bg-[#F7F7FB]'
                    }`}
                  >
                    <span className="truncate">{option.label}</span>
                    {isSelected && (
                      <Check className="w-3.5 h-3.5 text-[#4E45D5] shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
