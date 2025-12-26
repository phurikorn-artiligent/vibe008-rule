"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AssetTypeForm } from "./asset-type-form";
import { deleteAssetType } from "@/actions/asset-types";
import { toast } from "sonner";
import { useState } from "react";
import { MoreHorizontal, Plus, Pencil, Trash2 } from "lucide-react";
import { AssetTypeValues } from "@/lib/schemas";
import { ErrorModal } from "@/components/ui/error-modal";

interface AssetTypeListProps {
  data: AssetTypeValues[];
}

export function AssetTypeList({ data }: AssetTypeListProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [editingType, setEditingType] = useState<AssetTypeValues | null>(null);

  // Error Modal State
  const [errorModalOpen, setErrorModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this asset type?")) return;

    const result = await deleteAssetType(id);
    if (result.success) {
      toast.success("Asset type deleted");
    } else {
      setErrorMessage(result.error || "Failed to delete asset type");
      setErrorModalOpen(true);
    }
  };

  const handleEdit = (type: AssetTypeValues) => {
    setEditingType(type);
    setIsOpen(true);
  };

  const handleAddNew = () => {
    setEditingType(null);
    setIsOpen(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Asset Types</h2>
        <Button onClick={handleAddNew}>
          <Plus className="mr-2 h-4 w-4" /> Add New
        </Button>
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingType ? "Edit Asset Type" : "Add Asset Type"}
            </DialogTitle>
          </DialogHeader>
          <AssetTypeForm
            initialData={editingType || undefined}
            onSuccess={() => setIsOpen(false)}
          />
        </DialogContent>
      </Dialog>

      <div className="rounded-md border hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Description</TableHead>
              <TableHead className="w-[100px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={3} className="text-center h-24">
                  No asset types found.
                </TableCell>
              </TableRow>
            ) : (
              data.map((type) => (
                <TableRow key={type.id}>
                  <TableCell className="font-medium">{type.name}</TableCell>
                  <TableCell>{type.description}</TableCell>
                  <TableCell>
                    <ActionsMenu type={type} onEdit={handleEdit} onDelete={handleDelete} />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Mobile Card View */}
      <div className="grid grid-cols-1 gap-4 md:hidden">
        {data.length === 0 ? (
          <div className="text-center p-8 border rounded-md text-muted-foreground">
            No asset types found.
          </div>
        ) : (
          data.map((type) => (
            <div key={type.id} className="p-4 border rounded-lg bg-card text-card-foreground shadow-sm flex justify-between items-start">
              <div>
                <div className="font-semibold">{type.name}</div>
                <div className="text-sm text-muted-foreground mt-1">
                  {type.description || "No description"}
                </div>
              </div>
              <ActionsMenu type={type} onEdit={handleEdit} onDelete={handleDelete} />
            </div>
          ))
        )}
      </div>

      <ErrorModal
        isOpen={errorModalOpen}
        onClose={() => setErrorModalOpen(false)}
        title="Operation Failed"
        message={errorMessage}
      />
    </div>
  );
}

function ActionsMenu({ 
  type, 
  onEdit, 
  onDelete 
}: { 
  type: AssetTypeValues; 
  onEdit: (t: AssetTypeValues) => void; 
  onDelete: (id: number) => void; 
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0">
          <span className="sr-only">Open menu</span>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Actions</DropdownMenuLabel>
        <DropdownMenuItem onClick={() => onEdit(type)}>
          <Pencil className="mr-2 h-4 w-4" />
          Edit
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => onDelete(type.id!)}
          className="text-red-600"
        >
          <Trash2 className="mr-2 h-4 w-4" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
