import { useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { colombianDepartments } from "@/data/colombianLocations";
import { cn } from "@/lib/utils";
import type { DestinationValue } from "@/hooks/useShippingDestination";

const comboClass =
  "w-full justify-between h-10 border border-input bg-background px-3.5 font-normal text-foreground shadow-sm hover:bg-background hover:text-foreground hover:border-primary/40 hover:shadow-sm";

interface ComboProps {
  id: string;
  label: string;
  value: string;
  placeholder: string;
  searchPlaceholder: string;
  emptyText: string;
  options: string[];
  disabled?: boolean;
  onSelect: (value: string) => void;
}

/** Selector con búsqueda (departamento o ciudad) */
export const SearchCombo = ({ id, label, value, placeholder, searchPlaceholder, emptyText, options, disabled, onSelect }: ComboProps) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <Popover modal open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            disabled={disabled}
            className={cn(comboClass, !value && "text-muted-foreground", disabled && "opacity-50 cursor-not-allowed")}
          >
            <span className="truncate">{value || placeholder}</span>
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className="w-[var(--radix-popover-trigger-width)] min-w-[14rem] p-0 z-50"
          align="start"
          onWheel={(e) => e.stopPropagation()}
          onTouchMove={(e) => e.stopPropagation()}
        >
          <Command>
            <CommandInput placeholder={searchPlaceholder} />
            <CommandList className="max-h-[40vh] overscroll-contain [-webkit-overflow-scrolling:touch] [touch-action:pan-y]">
              <CommandEmpty>{emptyText}</CommandEmpty>
              <CommandGroup>
                {options.map((option) => (
                  <CommandItem
                    key={option}
                    value={option}
                    onSelect={() => {
                      onSelect(option);
                      setOpen(false);
                    }}
                  >
                    <Check className={cn("mr-2 h-4 w-4", value === option ? "opacity-100" : "opacity-0")} />
                    {option}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
};

/** Departamento + ciudad de destino (carrito) */
export const DestinationPicker = ({ value, onChange }: { value: DestinationValue; onChange: (v: DestinationValue) => void }) => {
  const cities = colombianDepartments.find((d) => d.name === value.department)?.cities ?? [];
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
      <SearchCombo
        id="dest-department"
        label="Departamento"
        value={value.department}
        placeholder="Selecciona"
        searchPlaceholder="Buscar departamento..."
        emptyText="No se encontró el departamento."
        options={colombianDepartments.map((d) => d.name)}
        onSelect={(department) => onChange({ department, city: department === value.department ? value.city : "" })}
      />
      <SearchCombo
        id="dest-city"
        label="Ciudad o municipio"
        value={value.city}
        placeholder={value.department ? "Selecciona" : "Primero el departamento"}
        searchPlaceholder="Buscar ciudad..."
        emptyText="No se encontró la ciudad."
        options={cities}
        disabled={!value.department}
        onSelect={(city) => onChange({ ...value, city })}
      />
    </div>
  );
};
