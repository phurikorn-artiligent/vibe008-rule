"use client";

import { AssetType } from "@prisma/client";
import { Check, ChevronsUpDown, Search } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useDebouncedCallback } from "use-debounce";

import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

interface AssetFiltersProps {
  assetTypes: AssetType[];
}

export function AssetFilters({ assetTypes }: AssetFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [openType, setOpenType] = useState(false);

  // Debounce search input to avoid too many requests
  const handleSearch = useDebouncedCallback((term: string) => {
    const params = new URLSearchParams(searchParams);
    if (term) {
      params.set("search", term);
    } else {
      params.delete("search");
    }
    params.set("page", "1"); // Reset to page 1 on search
    router.replace(`?${params.toString()}`);
  }, 300);

  const handleStatusChange = (value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value && value !== "ALL") {
      params.set("status", value);
    } else {
      params.delete("status");
    }
    params.set("page", "1");
    router.replace(`?${params.toString()}`);
  };

  const handleTypeChange = (value: string) => {
    const params = new URLSearchParams(searchParams);
    const selectedType = assetTypes.find((type) => type.name === value);
    if (selectedType) {
      params.set("typeId", selectedType.id.toString());
    } else {
      params.delete("typeId");
    }
    params.set("page", "1");
    router.replace(`?${params.toString()}`);
    setOpenType(false);
  };

  const currentTypeId = searchParams.get("typeId");
  const selectedTypeName = currentTypeId
    ? assetTypes.find((type) => type.id === Number(currentTypeId))?.name
    : "";

  return (
    <div className="flex flex-col sm:flex-row gap-4 mb-6">
      <div className="relative flex-1">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by name or code..."
          className="pl-8"
          defaultValue={searchParams.get("search")?.toString()}
          onChange={(e) => handleSearch(e.target.value)}
        />
      </div>
      <div className="flex gap-4">
        <Select
          defaultValue={searchParams.get("status") || "ALL"}
          onValueChange={handleStatusChange}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Statuses</SelectItem>
            <SelectItem value="AVAILABLE">Available</SelectItem>
            <SelectItem value="IN_USE">In Use</SelectItem>
            <SelectItem value="MAINTENANCE">Maintenance</SelectItem>
            <SelectItem value="RETIRED">Retired</SelectItem>
          </SelectContent>
        </Select>

        <Popover open={openType} onOpenChange={setOpenType}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              role="combobox"
              aria-expanded={openType}
              className="w-[200px] justify-between"
            >
              {selectedTypeName || "All Types"}
              <ChevronsUpDown className="ml-2 h-4 w-4 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[200px] p-0">
            <Command>
              <CommandInput placeholder="Search type..." />
              <CommandList>
                <CommandEmpty>No type found.</CommandEmpty>
                <CommandGroup>
                  <CommandItem onSelect={() => handleTypeChange("")}>
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        !currentTypeId ? "opacity-100" : "opacity-0"
                      )}
                    />
                    All Types
                  </CommandItem>
                  {assetTypes.map((type) => (
                    <CommandItem
                      key={type.id}
                      value={type.name}
                      onSelect={() => handleTypeChange(type.name)}
                    >
                      <Check
                        className={cn(
                          "mr-2 h-4 w-4",
                          Number(currentTypeId) === type.id
                            ? "opacity-100"
                            : "opacity-0"
                        )}
                      />
                      {type.name}
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}
