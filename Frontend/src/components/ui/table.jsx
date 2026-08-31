/* ============================================================
   Table Component (custom)
   ============================================================
   Purpose:
     Accessible table primitive with styled sub-components.
     Uses semantic HTML (<table>, <thead>, <tbody>, etc.)
     with clean Tailwind styling.
   
   Sub-components:
     Table        - Scrollable wrapper with <table> element
     TableHeader  - <thead> with bottom border on rows
     TableBody    - <tbody> (last row has no border)
     TableRow     - <tr> with hover highlight and bottom border
     TableHead    - <th> with muted text, left-aligned
     TableCell    - <td> with padding and vertical alignment
     TableCaption - <caption> with muted styling
   
   Props:
     - className : additional Tailwind classes on each element
   ============================================================ */

import React from "react";
import { cn } from "@/lib/utils";

const Table = ({ className, ...props }) => (
  <div className="relative w-full overflow-auto">
    <table className={cn("w-full caption-bottom text-sm", className)} {...props} />
  </div>
);

const TableHeader = ({ className, ...props }) => (
  <thead className={cn("[&_tr]:border-b", className)} {...props} />
);

const TableBody = ({ className, ...props }) => (
  <tbody className={cn("[&_tr:last-child]:border-0", className)} {...props} />
);

const TableRow = ({ className, ...props }) => (
  <tr
    className={cn("border-b transition-colors hover:bg-muted/50", className)}
    {...props}
  />
);

const TableHead = ({ className, ...props }) => (
  <th
    className={cn(
      "h-10 px-2 text-left align-middle font-medium text-muted-foreground",
      className
    )}
    {...props}
  />
);

const TableCell = ({ className, ...props }) => (
  <td className={cn("p-2 align-middle", className)} {...props} />
);

const TableCaption = ({ className, ...props }) => (
  <caption className={cn("mt-4 text-sm text-muted-foreground", className)} {...props} />
);

export {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  TableCaption,
};
