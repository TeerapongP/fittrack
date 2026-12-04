"use client";

import { useMemo, useState } from "react";
import { format, isValid, parse } from "date-fns";
import { CalendarDays, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { FormField } from "@/components/shared/form-field";
import { Input } from "@/components/ui/input";

function parseDate(value: string) {
  if (!value) return undefined;
  const date = parse(value, "yyyy-MM-dd", new Date(2000, 0, 1));
  return isValid(date) && format(date, "yyyy-MM-dd") === value ? date : undefined;
}

export function DatePicker({
  id,
  name,
  label,
  defaultValue = "",
  required = false,
  description,
}: {
  id: string;
  name: string;
  label: string;
  defaultValue?: string;
  required?: boolean;
  description?: string;
}) {
  const [value, setValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const selectedDate = useMemo(() => parseDate(value), [value]);

  return (
    <FormField id={id} label={label} required={required} description={description}>
      <div className="flex min-w-0 gap-2">
        <Input
          id={id}
          name={name}
          value={value}
          onChange={(event) => setValue(event.currentTarget.value)}
          type="text"
          inputMode="numeric"
          placeholder="YYYY-MM-DD"
          title="Use the YYYY-MM-DD date format."
          required={required}
          aria-invalid={value !== "" && selectedDate === undefined}
          className="min-w-0 flex-1 tabular-nums"
        />
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger
            render={
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label={`Open ${label} calendar`}
                aria-expanded={open}
              />
            }
          >
            <CalendarDays aria-hidden="true" />
          </PopoverTrigger>
          <PopoverContent
            align="end"
            sideOffset={8}
            className="w-auto max-w-[calc(100vw-2rem)] gap-2 p-2"
          >
            <Calendar
              mode="single"
              selected={selectedDate}
              defaultMonth={selectedDate ?? new Date()}
              onSelect={(date) => {
                if (!date) return;
                setValue(format(date, "yyyy-MM-dd"));
                setOpen(false);
              }}
            />
            <div className="flex items-center justify-between border-t px-2 pt-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setValue("");
                  setOpen(false);
                }}
              >
                <RotateCcw aria-hidden="true" /> Clear
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setValue(format(new Date(), "yyyy-MM-dd"));
                  setOpen(false);
                }}
              >
                Today
              </Button>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </FormField>
  );
}
