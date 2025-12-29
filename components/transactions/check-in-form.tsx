"use client";

import { Asset } from "@prisma/client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { format } from "date-fns";
import { CalendarIcon, Check, ChevronsUpDown } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";

import { returnAsset } from "@/actions/transactions";

const formSchema = z.object({
  assetId: z.number(),
  notes: z.string().optional(),
  date: z.date(),
});

type FormValues = z.infer<typeof formSchema>;

interface CheckInFormProps {
  assets: (Asset & { 
      transactions?: { 
          user: { 
              name: string | null; 
              email: string | null 
          } | null 
      }[] 
  })[];
}

export function CheckInForm({ assets }: CheckInFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [openAsset, setOpenAsset] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema) as any,
    defaultValues: {
      notes: "",
      date: new Date(),
    },
  });

  async function onSubmit(data: FormValues) {
    setIsLoading(true);
    try {
        const result = await returnAsset(data);

      if (result.success) {
        toast.success("Asset returned successfully");
        router.push("/assets");
        router.refresh();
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
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="assetId"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>Asset to Return</FormLabel>
                <Popover open={openAsset} onOpenChange={setOpenAsset}>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant="outline"
                        role="combobox"
                        className={cn(
                          "w-full justify-between",
                          !field.value && "text-muted-foreground"
                        )}
                      >
                        {field.value
                          ? (() => {
                              const asset = assets.find((a) => a.id === field.value);
                              if (!asset) return "Select asset";
                              
                              const holder = asset.transactions?.[0]?.user;
                              const holderInfo = holder && holder.name ? ` (Held by: ${holder.name})` : (holder && holder.email ? ` (Held by: ${holder.email})` : '');
                              return `${asset.code} - ${asset.name}${holderInfo}`;
                            })()
                          : "Select asset"}
                        <ChevronsUpDown className="ml-2 h-4 w-4 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-[300px] p-0">
                    <Command>
                      <CommandInput placeholder="Search asset..." />
                      <CommandList>
                        <CommandEmpty>No asset found.</CommandEmpty>
                        <CommandGroup>
                          {assets.map((asset) => {
                             const holder = asset.transactions?.[0]?.user;
                             const holderName = holder ? (holder.name || holder.email) : undefined;
                             const searchString = `${asset.code} ${asset.name} ${holderName || ''}`;
                             const displayLabel = `${asset.code} - ${asset.name}`;
                             
                             return (
                            <CommandItem
                              value={searchString}
                              key={asset.id}
                              onSelect={() => {
                                form.setValue("assetId", asset.id);
                                setOpenAsset(false);
                              }}
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-4 w-4",
                                  asset.id === field.value
                                    ? "opacity-100"
                                    : "opacity-0"
                                )}
                              />
                              <div className="flex flex-col">
                                <span><span className="font-bold">{asset.code}</span> - {asset.name}</span>
                                {holderName && <span className="text-xs text-muted-foreground">Held by: {holderName}</span>}
                              </div>
                            </CommandItem>
                          )})}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="date"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>Return Date</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-full pl-3 text-left font-normal",
                          !field.value && "text-muted-foreground"
                        )}
                      >
                        {field.value ? (
                          format(field.value, "PPP")
                        ) : (
                          <span>Pick a date</span>
                        )}
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                      disabled={(date) =>
                        date > new Date() || date < new Date("1900-01-01")
                      }
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notes</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Condition of asset, reason for return..."
                  className="resize-none"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" disabled={isLoading}>
          {isLoading ? "Returning..." : "Return Asset"}
        </Button>
      </form>
    </Form>
  );
}
