import { useState, useRef, useEffect } from 'react';

export default function InlineEdit({ value, onSave, type = 'text', className = '', formatDisplay, placeholder = '—' }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(value);
  const inputRef = useRef(null);

  useEffect(() => { setEditValue(value); }, [value]);
  useEffect(() => { if (isEditing && inputRef.current) inputRef.current.select(); }, [isEditing]);

  const handleSave = async () => {
    setIsEditing(false);
    const newVal = type === 'number' ? parseFloat(editValue) || 0 : editValue;
    if (newVal !== value) {
      await onSave(newVal);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') { e.preventDefault(); handleSave(); }
    if (e.key === 'Escape') { setEditValue(value); setIsEditing(false); }
  };

  if (isEditing) {
    return (
      <input
        ref={inputRef}
        type={type}
        step={type === 'number' ? 'any' : undefined}
        value={editValue}
        onChange={(e) => setEditValue(e.target.value)}
        onBlur={handleSave}
        onKeyDown={handleKeyDown}
        className={`border border-blue-400 rounded px-1 py-0.5 text-sm outline-none focus:ring-1 focus:ring-blue-400 w-full ${className}`}
      />
    );
  }

  const displayValue = value != null && value !== ''
    ? (formatDisplay ? formatDisplay(value) : value)
    : placeholder;

  return (
    <span
      onClick={(e) => { e.stopPropagation(); setIsEditing(true); }}
      className={`cursor-pointer hover:bg-blue-50 border-b border-dashed border-transparent hover:border-gray-400 px-1 py-0.5 rounded inline-block w-full ${className}`}
      title="Click para editar"
    >
      {displayValue}
    </span>
  );
}
