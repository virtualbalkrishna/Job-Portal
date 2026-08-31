/* ============================================================
   Select Component (custom, not Radix-based)
   ============================================================
   Purpose:
     Dropdown select built with React Context (no Radix dependency).
     Composed of: Select, SelectTrigger, SelectValue,
     SelectContent, SelectGroup, SelectLabel, SelectItem.
   
   How it works:
     - Select creates a Context that tracks open/close state and
       the currently selected value's display label.
     - SelectTrigger toggles the dropdown on click.
     - SelectItem calls handleSelect which updates the label,
       closes the dropdown, and fires onValueChange.
   
   Props:
     - onValueChange : callback(value) fired when an item is selected
   ============================================================ */

import React, { createContext, useContext, useMemo, useState } from "react";
import { cn } from "@/lib/utils";

const SelectContext = createContext(null);

/* Root wrapper: provides context with open/close state and selection handler */
const Select = ({ children, onValueChange }) => {
  const [open, setOpen] = useState(false);
  const [valueLabel, setValueLabel] = useState("");

  const contextValue = useMemo(
    () => ({
      open,
      setOpen,
      valueLabel,
      handleSelect: (value, label) => {
        setValueLabel(label);
        setOpen(false);
        if (onValueChange) onValueChange(value);
      },
    }),
    [open, valueLabel, onValueChange]
  );

  return <SelectContext.Provider value={contextValue}>{children}</SelectContext.Provider>;
};

/* Trigger button: opens/closes the dropdown on click */
const SelectTrigger = ({ className, children }) => {
  const ctx = useContext(SelectContext);
  return (
    <button
      type="button"
      onClick={() => ctx?.setOpen(!ctx.open)}
      className={cn(
        "h-10 w-full min-w-[180px] rounded-md border border-input bg-background px-3 text-left text-sm",
        className
      )}
    >
      {children}
    </button>
  );
};

/* Value display: shows the selected label or a placeholder */
const SelectValue = ({ placeholder = "Select..." }) => {
  const ctx = useContext(SelectContext);
  return <span>{ctx?.valueLabel || placeholder}</span>;
};

/* Dropdown container: conditionally rendered when open */
const SelectContent = ({ className, children }) => {
  const ctx = useContext(SelectContext);
  if (!ctx?.open) return null;
  return (
    <div className={cn("mt-2 rounded-md border bg-white p-2 shadow", className)}>{children}</div>
  );
};

/* Groups items together visually */
const SelectGroup = ({ children }) => <div className="space-y-1">{children}</div>;

/* Group heading label */
const SelectLabel = ({ className, ...props }) => (
  <div className={cn("px-2 py-1.5 text-xs text-muted-foreground", className)} {...props} />
);

/* Individual option: fires handleSelect(value, children) on click */
const SelectItem = ({ value, className, children }) => {
  const ctx = useContext(SelectContext);
  return (
    <button
      type="button"
      onClick={() => ctx?.handleSelect(value, String(children))}
      className={cn(
        "block w-full rounded-sm px-2 py-1.5 text-left text-sm hover:bg-muted",
        className
      )}
    >
      {children}
    </button>
  );
};

export {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectLabel,
  SelectItem,
};
