/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from "react";
import {
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Paper,
  TableContainer,
  TableSortLabel,
  TablePagination,
  Box,
} from "@mui/material";

export type Column<T> = {
  key: keyof T;
  label: string;
  render?: (value: any, row: T) => React.ReactNode;
  sortable?: boolean;
  minWidth?: number;
  maxWidth?: number;
  width?: number;
  align?: "left" | "right" | "center";
};

export type ExternalPagination = {
  count: number;
  page: number;
  rowsPerPage: number;
  onPageChange: (event: unknown, newPage: number) => void;
  onRowsPerPageChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  rowsPerPageOptions?: number[];
  disabled?: boolean;
  showTotalCount?: boolean;
};

type CustomTableProps<T> = {
  data: T[];
  columns: Column<T>[];
  externalPagination?: ExternalPagination;
  maxHeight?: string | number;
  stickyHeader?: boolean;
  orderBy?: keyof T | string | null;
  orderAsc?: boolean;
  onSortRequest?: (property: keyof T) => void;
  onRowClick?: (row: T) => void; 
};


type Order = "asc" | "desc";

export function CustomTable<T>({
  data,
  columns,
  externalPagination,
  maxHeight = "100%",
  stickyHeader = true,
  orderBy: externalOrderBy,
  orderAsc: externalOrderAsc,
  onSortRequest,
  onRowClick,
}: CustomTableProps<T>) {
  const [order, setOrder] = useState<Order>("asc");
  const [orderBy, setOrderBy] = useState<keyof T | null>(null);

  const [internalPage, setInternalPage] = useState(0);
  const [internalRowsPerPage, setInternalRowsPerPage] = useState(15);

  const handleSort = (columnKey: keyof T) => {
    if (onSortRequest) {
      onSortRequest(columnKey);
    } else {
      const isAsc = orderBy === columnKey && order === "asc";
      setOrder(isAsc ? "desc" : "asc");
      setOrderBy(columnKey);
    }
  };

  const sortedData = React.useMemo(() => {
    if (onSortRequest || !orderBy) return data;

    return [...data].sort((a, b) => {
      const aValue = a[orderBy];
      const bValue = b[orderBy];
      if (aValue == null) return 1;
      if (bValue == null) return -1;
      const aStr = typeof aValue === "string" ? aValue.toLowerCase() : aValue;
      const bStr = typeof bValue === "string" ? bValue.toLowerCase() : bValue;
      if (aStr < bStr) return order === "asc" ? -1 : 1;
      if (aStr > bStr) return order === "asc" ? 1 : -1;
      return 0;
    });
  }, [data, order, orderBy, onSortRequest]);

  const displayData = externalPagination
    ? sortedData
    : sortedData.slice(
        internalPage * internalRowsPerPage,
        internalPage * internalRowsPerPage + internalRowsPerPage,
      );

  const paginationProps = externalPagination
    ? {
        component: "div" as const,
        rowsPerPageOptions: externalPagination.rowsPerPageOptions || [15],
        count: externalPagination.count,
        rowsPerPage: externalPagination.rowsPerPage,
        page: externalPagination.page,
        onPageChange: externalPagination.onPageChange,
        onRowsPerPageChange:
          externalPagination.onRowsPerPageChange || (() => {}),
        disabled: externalPagination.disabled || false,
      }
    : {
        component: "div" as const,
        rowsPerPageOptions: [5, 15, 25, 50],
        count: data.length,
        rowsPerPage: internalRowsPerPage,
        page: internalPage,
        onPageChange: (_: any, newPage: number) => setInternalPage(newPage),
        onRowsPerPageChange: (e: React.ChangeEvent<HTMLInputElement>) => {
          setInternalRowsPerPage(parseInt(e.target.value, 10));
          setInternalPage(0);
        },
        disabled: false,
      };

  return (
    <Box
      sx={{
        height: maxHeight,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      <TableContainer
        component={Paper}
        sx={{
          flex: 1,
          overflow: "auto",
          maxHeight: "calc(100% - 52px)",
          "& .MuiTableContainer-root": {
            overflow: "auto",
          },
        }}
      >
        <Table
          stickyHeader={stickyHeader}
          size="small"
          sx={{
            width: "100%",
            minWidth: {
              xs: 650,
              sm: 800,
              md: 900,
              lg: 1000,
              xl: 1200,
            },
          }}
        >
          <TableHead>
            <TableRow>
              {columns.map((col) => (
                <TableCell
                  key={String(col.key)}
                  align={col.align || "left"}
                  sx={{
                    minWidth: col.minWidth || "auto",
                    maxWidth: col.maxWidth || "none",
                    width: col.width || "auto",
                    fontWeight: "bold",
                    backgroundColor: stickyHeader ? "#f5f5f5" : "inherit",
                    borderBottom: "2px solid #e0e0e0",
                    fontSize: { xs: "0.75rem", sm: "0.875rem" },
                    whiteSpace: "nowrap",
                  }}
                >
                  {col.sortable ? (
                    <TableSortLabel
                      active={
                        (onSortRequest ? externalOrderBy : orderBy) === col.key
                      }
                      direction={
                        onSortRequest
                          ? externalOrderAsc
                            ? "asc"
                            : "desc"
                          : orderBy === col.key
                            ? order
                            : "asc"
                      }
                      onClick={() => handleSort(col.key)}
                      sx={{
                        "& .MuiTableSortLabel-icon": {
                          fontSize: "1rem",
                        },
                      }}
                    >
                      {col.label}
                    </TableSortLabel>
                  ) : (
                    col.label
                  )}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
  {displayData.map((row, idx) => (
    <TableRow
  key={idx}
  hover
  onClick={() => onRowClick?.(row)}
  sx={{
    cursor: onRowClick ? "pointer" : "default",
    height: 40, // 🔹 trava altura fixa
    "& > *": {
      fontSize: { xs: "0.75rem", sm: "0.875rem" },
      transition: "background-color 0.2s ease-in-out",
    },
    "&:hover > *": {
      backgroundColor: "#d3d3d3",
    },
  }}
>


      {columns.map((col) => (
        <TableCell
          key={String(col.key)}
          align={col.align || "left"}
          sx={{
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            maxWidth: col.maxWidth || "200px",
          }}
        >
          {col.render
            ? col.render(row[col.key], row)
            : String(row[col.key] ?? "")}
        </TableCell>
      ))}
    </TableRow>
  ))}
</TableBody>

        </Table>
      </TableContainer>

      <Paper
        elevation={0}
        sx={{
          borderTop: "1px solid #e0e0e0",
          backgroundColor: "#fafafa",
          flexShrink: 0,
        }}
      >
        <TablePagination
          {...paginationProps}
          labelRowsPerPage="Linhas por página:"
          labelDisplayedRows={({ from, to, count }) => {
            const showTotal =
              !externalPagination ||
              externalPagination.showTotalCount !== false;

            if (showTotal) {
              return `${from}–${to} de ${count}`;
            }
            return `${from}–${to}`;
          }}
          sx={{
            "& .MuiTablePagination-toolbar": {
              minHeight: "52px",
              padding: { xs: "0 8px", sm: "0 16px" },
              gap: { xs: 0.5, sm: 1 },
              alignItems: "center",
              justifyContent: "flex-start",
              flexWrap: "nowrap",
              fontSize: { xs: "0.75rem", sm: "0.875rem" },
            },
            "& .MuiTablePagination-selectLabel": {
              margin: 0,
              flexShrink: 0,
              fontSize: { xs: "0.75rem", sm: "0.875rem" },
            },
            "& .MuiInputBase-root": {
              margin: { xs: "0 4px", sm: "0 8px" },
              fontSize: { xs: "0.75rem", sm: "0.875rem" },
            },
            "& .MuiTablePagination-displayedRows": {
              margin: { xs: "0 4px", sm: "0 8px" },
              fontSize: { xs: "0.75rem", sm: "0.875rem" },
            },
            "& .MuiTablePagination-actions": {
              marginLeft: "auto !important",
              flexShrink: 0,
              "& .MuiIconButton-root": {
                padding: { xs: "4px", sm: "8px" },
              },
            },
          }}
        />
      </Paper>
    </Box>
  );
}
