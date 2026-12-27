"use client"

import { CaretDownIcon, CheckCircleIcon } from "@phosphor-icons/react"
import { useRef, useState, type ReactNode, type RefObject } from "react"

import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { FormField } from "@/components/ui/form"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"

export type SelectWithCreateOption = {
  value: string
  label: string
}

interface SelectWithCreateProps<TOption extends SelectWithCreateOption> {
  createItem?: { value: string; label: string; onSelect: () => void }
  disabled?: boolean
  error?: string
  id: string
  label: string
  onValueChange: (value: string) => void
  options: TOption[]
  placeholder?: string
  renderOption?: (option: TOption) => ReactNode
  searchPlaceholder?: string
  triggerRef?: RefObject<HTMLButtonElement | null>
  value: string
}

export function SelectWithCreate<TOption extends SelectWithCreateOption>(
  props: SelectWithCreateProps<TOption>,
) {
  if (props.searchPlaceholder) {
    return (
      <SearchableSelectWithCreate
        {...props}
        searchPlaceholder={props.searchPlaceholder}
      />
    )
  }

  return <PlainSelectWithCreate {...props} />
}

function PlainSelectWithCreate<TOption extends SelectWithCreateOption>({
  createItem,
  disabled,
  error,
  id,
  label,
  onValueChange,
  options,
  placeholder = "Select an option",
  renderOption = (option) => option.label,
  triggerRef,
  value,
}: SelectWithCreateProps<TOption>) {
  const selectedOption = options.find((option) => option.value === value)

  const handleValueChange = (nextValue: string) => {
    // Radix's hidden native select can emit an empty value while new options
    // register. There is no empty option here, so it must not clear the form.
    if (!nextValue) {
      return
    }

    if (createItem && nextValue === createItem.value) {
      createItem.onSelect()
      return
    }

    onValueChange(nextValue)
  }

  return (
    <FormField id={id} label={label} error={error}>
      {(fieldProps) => (
        <Select
          value={value}
          onValueChange={handleValueChange}
          disabled={disabled}
        >
          <SelectTrigger {...fieldProps} ref={triggerRef} variant="form">
            <SelectValue placeholder={placeholder}>
              {selectedOption ? renderOption(selectedOption) : null}
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="max-h-107.5" matchTriggerWidth>
            {options.map((option) => (
              <SelectItem
                key={option.value}
                value={option.value}
                variant="form"
              >
                {renderOption(option)}
              </SelectItem>
            ))}
            {createItem ? (
              <SelectItem value={createItem.value} variant="form">
                {createItem.label}
              </SelectItem>
            ) : null}
          </SelectContent>
        </Select>
      )}
    </FormField>
  )
}

function SearchableSelectWithCreate<TOption extends SelectWithCreateOption>({
  createItem,
  disabled,
  error,
  id,
  label,
  onValueChange,
  options,
  placeholder = "Select an option",
  renderOption = (option) => option.label,
  searchPlaceholder,
  triggerRef,
  value,
}: SelectWithCreateProps<TOption> & { searchPlaceholder: string }) {
  const [open, setOpen] = useState(false)
  const openedByTouch = useRef(false)
  const commandRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const selectedOption = options.find((option) => option.value === value)

  return (
    <FormField id={id} label={label} error={error}>
      {(fieldProps) => (
        <Popover modal open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              {...fieldProps}
              ref={triggerRef}
              role="combobox"
              variant="input"
              size="input"
              disabled={disabled}
              data-empty={!selectedOption}
              className="data-[empty=true]:text-muted-foreground data-[state=open]:border-finance-grey-500 data-[state=open]:ring-ring/50 justify-between gap-2 py-2 text-left data-[state=open]:ring-[3px]"
              onPointerDown={(event) => {
                openedByTouch.current = event.pointerType === "touch"
              }}
              onKeyDown={(event) => {
                if (
                  ["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)
                ) {
                  event.preventDefault()
                  openedByTouch.current = false
                  setOpen(true)
                }
              }}
            >
              <span className="min-w-0 truncate">
                {selectedOption ? renderOption(selectedOption) : placeholder}
              </span>
              <CaretDownIcon weight="fill" className="size-4" aria-hidden />
            </Button>
          </PopoverTrigger>
          <PopoverContent
            aria-label={label}
            align="start"
            className="w-(--radix-popover-trigger-width) max-w-[calc(100vw-2rem)] overflow-hidden rounded-lg border-0 p-0 shadow-lg"
            onOpenAutoFocus={(event) => {
              event.preventDefault()
              const target = openedByTouch.current
                ? commandRef.current
                : searchInputRef.current
              target?.focus({ preventScroll: true })
            }}
          >
            <Command
              ref={commandRef}
              label={searchPlaceholder}
              defaultValue={selectedOption?.value}
              vimBindings={false}
              filter={(itemValue, search, [optionLabel = ""] = []) =>
                Number(
                  itemValue === createItem?.value ||
                    normalizeSearch(optionLabel).includes(
                      normalizeSearch(search),
                    ),
                )
              }
              className="max-h-[min(26.875rem,var(--radix-popover-content-available-height))]"
            >
              <div className="mx-3 mt-3 mb-2 shrink-0 md:mx-5">
                <CommandInput
                  ref={searchInputRef}
                  placeholder={searchPlaceholder}
                  variant="search"
                />
              </div>
              <CommandList
                label={`${label} options`}
                className={cn(
                  "max-h-none min-h-0 overscroll-contain",
                  createItem && "scroll-pt-11",
                )}
              >
                {createItem ? (
                  <CommandItem
                    forceMount
                    value={createItem.value}
                    className="bg-popover sticky top-0 z-10 min-h-11 rounded-none border-b px-4 md:px-9"
                    onSelect={() => {
                      setOpen(false)
                      createItem.onSelect()
                    }}
                  >
                    {createItem.label}
                  </CommandItem>
                ) : null}
                {options.map((option) => (
                  <CommandItem
                    key={option.value}
                    value={option.value}
                    aria-label={option.label}
                    keywords={[option.label]}
                    className="border-border min-h-11 justify-between border-b px-4 py-3 last:border-0 md:mx-5"
                    onSelect={() => {
                      setOpen(false)
                      onValueChange(option.value)
                    }}
                  >
                    {renderOption(option)}
                    {option.value === value ? (
                      <CheckCircleIcon
                        weight="fill"
                        className="size-3.5"
                        aria-hidden
                      />
                    ) : null}
                  </CommandItem>
                ))}
              </CommandList>
              <CommandEmpty>
                <span role="status">No matching options.</span>
              </CommandEmpty>
            </Command>
          </PopoverContent>
        </Popover>
      )}
    </FormField>
  )
}

function normalizeSearch(text: string) {
  return text.trim().normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
}
