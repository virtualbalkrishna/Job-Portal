import React, { createContext, useContext, useMemo, useState } from "react";
import { cn } from "@/lib/utils";

const SelectContext = createContext(null);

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

const SelectValue = ({ placeholder = "Select..." }) => {
  const ctx = useContext(SelectContext);
  return <span>{ctx?.valueLabel || placeholder}</span>;
};

const SelectContent = ({ className, children }) => {
  const ctx = useContext(SelectContext);
  if (!ctx?.open) return null;
  return (
    <div className={cn("mt-2 rounded-md border bg-white p-2 shadow", className)}>{children}</div>
  );
};

const SelectGroup = ({ children }) => <div className="space-y-1">{children}</div>;

const SelectLabel = ({ className, ...props }) => (
  <div className={cn("px-2 py-1.5 text-xs text-muted-foreground", className)} {...props} />
);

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
