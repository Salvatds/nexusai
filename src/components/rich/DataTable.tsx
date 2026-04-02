import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpDown } from 'lucide-react';
import type { DataTableData } from '@/types/message';

interface DataTableProps {
  data: DataTableData;
}

export default function DataTable({ data }: DataTableProps) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortAsc, setSortAsc] = useState(true);

  const handleSort = (key: string) => {
    if (!data.sortable) return;
    if (sortKey === key) {
      setSortAsc(!sortAsc);
    } else {
      setSortKey(key);
      setSortAsc(true);
    }
  };

  const sortedRows = [...data.rows];
  if (sortKey) {
    sortedRows.sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortAsc ? aVal - bVal : bVal - aVal;
      }
      const cmp = String(aVal).localeCompare(String(bVal));
      return sortAsc ? cmp : -cmp;
    });
  }

  const alignClass = (align?: string) =>
    align === 'center' ? 'text-center' : align === 'right' ? 'text-right' : 'text-left';

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-[var(--radius-md)] bg-[var(--bg-elevated)]/80 backdrop-blur-sm border border-[var(--border-default)] overflow-hidden"
    >
      {data.title && (
        <div className="px-4 pt-3 pb-2">
          <h4 className="text-sm font-semibold text-[var(--text-primary)]">{data.title}</h4>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[var(--border-default)]">
              {data.columns.map((col) => (
                <th
                  key={col.key}
                  onClick={() => handleSort(col.key)}
                  className={`
                    px-4 py-2.5 text-xs font-semibold uppercase tracking-wider
                    text-[var(--text-tertiary)] ${alignClass(col.align)}
                    ${data.sortable ? 'cursor-pointer hover:text-[var(--text-primary)] select-none' : ''}
                  `}
                >
                  <span className="inline-flex items-center gap-1">
                    {col.label}
                    {data.sortable && sortKey === col.key && (
                      <ArrowUpDown className="w-3 h-3" />
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sortedRows.map((row, ri) => (
              <tr
                key={ri}
                className={`
                  border-b border-[var(--border-default)]/50 last:border-b-0
                  ${ri % 2 === 1 ? 'bg-[var(--bg-primary)]/30' : ''}
                  hover:bg-[var(--bg-primary)]/50 transition-colors
                `}
              >
                {data.columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-4 py-2.5 text-[var(--text-primary)] ${alignClass(col.align)}`}
                  >
                    {row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
