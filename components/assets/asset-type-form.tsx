"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { assetTypeSchema, AssetTypeValues } from "@/lib/schemas";
import { createAssetType, updateAssetType } from "@/actions/asset-types";
import { toast } from "sonner";
import { useState } from "react";

interface AssetTypeFormProps {
  initialData?: AssetTypeValues;
  onSuccess: () => void;
}

export function AssetTypeForm({ initialData, onSuccess }: AssetTypeFormProps) {
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<AssetTypeValues>({
    resolver: zodResolver(assetTypeSchema),
    defaultValues: initialData || {
      name: "",
      description: "",
    },
  });

  async function onSubmit(data: AssetTypeValues) {
    setIsLoading(true);
    try {
      let result;
      if (initialData?.id) {
        result = await updateAssetType(initialData.id, data);
      } else {
        result = await createAssetType(data);
      }

      if (result.success) {
        toast.success(
          initialData ? "Asset type updated" : "Asset type created"
        );
        onSuccess();
      } else {
        toast.error(result.error);
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g. Laptop" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Input placeholder="Optional description" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-end space-x-2">
          <Button type="submit" disabled={isLoading}>
            {isLoading ? "Saving..." : "Save"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
