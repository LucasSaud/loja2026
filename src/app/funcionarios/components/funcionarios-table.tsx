
'use client';

import * as React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2 } from 'lucide-react';
import type { Employee } from '@/lib/types';
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getPaginationRowModel,
  SortingState,
  getSortedRowModel,
  ColumnFiltersState,
  getFilteredRowModel,
} from '@tanstack/react-table';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import { useData } from '@/lib/data';
import { useToast } from '@/hooks/use-toast';
import { DeleteConfirmationDialog } from '@/components/delete-confirmation-dialog';
import { formatPhoneNumber } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';

type FuncionariosTableProps = {
  data: Employee[];
};

export function FuncionariosTable({ data }: FuncionariosTableProps) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] =
    React.useState<ColumnFiltersState>([]);
  const { deleteEmployee } = useData();
  const { toast } = useToast();
  const [employeeToDelete, setEmployeeToDelete] =
    React.useState<Employee | null>(null);
  const [pagination, setPagination] = React.useState({
    pageIndex: 0,
    pageSize: 10,
  });

  const handleDelete = (employee: Employee) => {
    setEmployeeToDelete(employee);
  };

  const confirmDelete = () => {
    if (employeeToDelete) {
      deleteEmployee(employeeToDelete.id);
      toast({
        title: 'Funcionário Demitido',
        description: `O funcionário "${employeeToDelete.firstName} ${employeeToDelete.lastName}" foi removido do sistema.`,
      });
      setEmployeeToDelete(null);
    }
  };

  const columns: ColumnDef<Employee>[] = [
    {
      accessorKey: 'employeeCode',
      header: 'Código',
    },
    {
      accessorKey: 'firstName',
      header: 'Nome',
      cell: ({ row }) => `${row.original.firstName} ${row.original.lastName}`,
    },
    {
      accessorKey: 'email',
      header: 'Email',
    },
    {
      accessorKey: 'phone',
      header: 'Contato',
      cell: ({ row }) =>
        row.original.phone
          ? formatPhoneNumber(row.original.phone)
          : '',
    },
     {
      accessorKey: 'address',
      header: 'Endereço',
    },
    {
      accessorKey: 'role',
      header: 'Cargo',
    },
    {
      id: 'actions',
      header: () => <div className="text-center">Ações</div>,
      cell: ({ row }) => {
        const employee = row.original;
        return (
          <div className="flex items-center justify-center gap-2">
            <Button variant="ghost" size="icon" className="h-8 w-8" asChild>
              <Link href={`/funcionarios/${employee.id}/edit`}>
                <Pencil className="h-4 w-4" />
                <span className="sr-only">Editar</span>
              </Link>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-red-500 hover:text-red-600"
              onClick={() => handleDelete(employee)}
            >
              <Trash2 className="h-4 w-4" />
              <span className="sr-only">Demitir</span>
            </Button>
          </div>
        );
      },
    },
  ];

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(),
    onPaginationChange: setPagination,
    state: {
      sorting,
      columnFilters,
      pagination,
    },
  });

  return (
    <>
      <DeleteConfirmationDialog
        isOpen={!!employeeToDelete}
        onOpenChange={() => setEmployeeToDelete(null)}
        onConfirm={confirmDelete}
        itemName={`${employeeToDelete?.firstName} ${employeeToDelete?.lastName}`}
        itemType="funcionário"
        actionName="Demitir"
      />
      <div className="flex flex-col gap-4">
        <div className="flex items-center">
          <Input
            placeholder="Filtrar por nome..."
            value={
              (table.getColumn('firstName')?.getFilterValue() as string) ?? ''
            }
            onChange={(event) =>
              table.getColumn('firstName')?.setFilterValue(event.target.value)
            }
            className="max-w-sm"
          />
        </div>
        <Card className="bg-yellow-100 font-mono text-black border-yellow-200 shadow-lg">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id} className="border-b-gray-400 border-dashed hover:bg-yellow-100/50">
                    {headerGroup.headers.map((header) => {
                      return (
                        <TableHead key={header.id} className="text-black">
                          {header.isPlaceholder
                            ? null
                            : flexRender(
                                header.column.columnDef.header,
                                header.getContext()
                              )}
                        </TableHead>
                      );
                    })}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {table.getRowModel().rows?.length ? (
                  table.getRowModel().rows.map((row) => (
                      <TableRow
                        key={row.id}
                        data-state={row.getIsSelected() && 'selected'}
                        className="text-xs border-b border-dashed border-gray-400/50 hover:bg-yellow-100/50"
                      >
                        {row.getVisibleCells().map((cell) => (
                          <TableCell key={cell.id}>
                            {flexRender(
                              cell.column.columnDef.cell,
                              cell.getContext()
                            )}
                          </TableCell>
                        ))}
                      </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={columns.length}
                      className="h-24 text-center"
                    >
                      Nenhum resultado.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <div className="flex items-center justify-end space-x-2 py-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            Anterior
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            Próximo
          </Button>
        </div>
      </div>
    </>
  );
}
