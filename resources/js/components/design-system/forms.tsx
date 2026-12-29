import * as React from 'react';
import { CalendarIcon, Check, Copy, Search } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Combobox,
    ComboboxContent,
    ComboboxEmpty,
    ComboboxInput,
    ComboboxItem,
    ComboboxList,
} from '@/components/ui/combobox';
import {
    Field,
    FieldContent,
    FieldDescription,
    FieldError,
    FieldGroup,
    FieldLabel,
    FieldLegend,
    FieldSeparator,
    FieldSet,
    FieldTitle,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
    InputGroup,
    InputGroupAddon,
    InputGroupButton,
    InputGroupInput,
} from '@/components/ui/input-group';
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSeparator,
    InputOTPSlot,
} from '@/components/ui/input-otp';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';

import { ComponentSection, Example, ExampleGrid } from './section';

const teams = [
    { value: 'engineering', label: 'Engineering' },
    { value: 'design', label: 'Design' },
    { value: 'marketing', label: 'Marketing' },
    { value: 'operations', label: 'Operations' },
] as const;

const frameworks = [
    'Next.js',
    'Payload',
    'Clerk',
    'Tailwind CSS',
    'shadcn/ui',
    'Base UI',
] as const;

export function Forms() {
    const [budget, setBudget] = React.useState<number[]>([64]);
    const [date, setDate] = React.useState<Date | undefined>(
        new Date(2026, 11, 2),
    );
    const [pickerOpen, setPickerOpen] = React.useState(false);

    return (
        <>
            <ComponentSection
                title="Text fields"
                description="Labels, descriptions, and errors share one Field composition so every input reads the same."
            >
                <Example>
                    <FieldGroup>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field>
                                <FieldLabel htmlFor="ds-full-name">
                                    Full name
                                </FieldLabel>
                                <Input
                                    id="ds-full-name"
                                    placeholder="Ada Lovelace"
                                    autoComplete="name"
                                />
                                <FieldDescription>
                                    Shown on your public profile.
                                </FieldDescription>
                            </Field>
                            <Field>
                                <FieldLabel htmlFor="ds-email">
                                    Email address
                                </FieldLabel>
                                <Input
                                    id="ds-email"
                                    type="email"
                                    placeholder="ada@example.com"
                                    autoComplete="email"
                                />
                                <FieldDescription>
                                    We only use this for account notices.
                                </FieldDescription>
                            </Field>
                            <Field data-disabled>
                                <FieldLabel htmlFor="ds-workspace">
                                    Workspace
                                </FieldLabel>
                                <Input
                                    id="ds-workspace"
                                    defaultValue="acme-design"
                                    disabled
                                />
                                <FieldDescription>
                                    Contact an owner to change the workspace
                                    slug.
                                </FieldDescription>
                            </Field>
                            <Field data-invalid>
                                <FieldLabel htmlFor="ds-slug">
                                    Project slug
                                </FieldLabel>
                                <Input
                                    id="ds-slug"
                                    defaultValue="my project!"
                                    aria-invalid
                                />
                                <FieldError>
                                    Use lowercase letters, numbers, and hyphens
                                    only.
                                </FieldError>
                            </Field>
                        </div>
                    </FieldGroup>
                </Example>
            </ComponentSection>

            <ExampleGrid>
                <ComponentSection
                    title="Input group"
                    description="Add icons, keyboard hints, and inline actions without breaking the input rhythm."
                >
                    <div className="space-y-4">
                        <InputGroup>
                            <InputGroupAddon>
                                <Search />
                            </InputGroupAddon>
                            <InputGroupInput
                                placeholder="Search components..."
                                aria-label="Search components"
                            />
                            <InputGroupAddon align="inline-end">
                                <kbd className="rounded border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                                    ⌘K
                                </kbd>
                            </InputGroupAddon>
                        </InputGroup>

                        <InputGroup>
                            <InputGroupInput
                                defaultValue="https://acme.dev/api/v1"
                                aria-label="API endpoint"
                                readOnly
                            />
                            <InputGroupAddon align="inline-end">
                                <InputGroupButton aria-label="Copy endpoint">
                                    <Copy />
                                </InputGroupButton>
                            </InputGroupAddon>
                        </InputGroup>
                    </div>
                </ComponentSection>

                <ComponentSection
                    title="Textarea"
                    description="Multi-line fields grow with their content and share the same focus treatment."
                >
                    <Field>
                        <FieldLabel htmlFor="ds-bio">Bio</FieldLabel>
                        <Textarea
                            id="ds-bio"
                            placeholder="Tell your team what you work on..."
                            defaultValue="Designing calm interfaces and the systems behind them."
                        />
                        <FieldDescription>
                            Markdown is supported. 240 characters maximum.
                        </FieldDescription>
                    </Field>
                </ComponentSection>
            </ExampleGrid>

            <ExampleGrid>
                <ComponentSection
                    title="Select"
                    description="A single-choice menu with grouped options and a clear selected state."
                >
                    <Field>
                        <FieldLabel htmlFor="ds-team">Team</FieldLabel>
                        <Select items={teams} defaultValue="engineering">
                            <SelectTrigger id="ds-team" className="w-full">
                                <SelectValue placeholder="Select a team" />
                            </SelectTrigger>
                            <SelectContent>
                                {teams.map((team) => (
                                    <SelectItem
                                        key={team.value}
                                        value={team.value}
                                    >
                                        {team.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <FieldDescription>
                            Controls which projects appear in your sidebar.
                        </FieldDescription>
                    </Field>
                </ComponentSection>

                <ComponentSection
                    title="Combobox"
                    description="Searchable selection for longer lists, with keyboard navigation and clearable input."
                >
                    <Combobox items={frameworks}>
                        <Field>
                            <FieldLabel htmlFor="ds-framework">
                                Primary framework
                            </FieldLabel>
                            <ComboboxInput
                                id="ds-framework"
                                placeholder="Search frameworks..."
                                showTrigger
                                showClear
                                className="w-full"
                            />
                        </Field>
                        <ComboboxContent>
                            <ComboboxEmpty>No frameworks found.</ComboboxEmpty>
                            <ComboboxList>
                                {(item: string) => (
                                    <ComboboxItem key={item} value={item}>
                                        {item}
                                    </ComboboxItem>
                                )}
                            </ComboboxList>
                        </ComboboxContent>
                    </Combobox>
                </ComponentSection>
            </ExampleGrid>

            <ComponentSection
                title="Choice controls"
                description="Checkboxes, radios, and switches for preferences. Each control keeps a visible label and generous hit area."
            >
                <Example>
                    <div className="grid gap-8 lg:grid-cols-3">
                        <FieldSet>
                            <FieldLegend variant="label">
                                Notifications
                            </FieldLegend>
                            <FieldGroup className="gap-3">
                                <Field orientation="horizontal">
                                    <Checkbox
                                        id="ds-notify-product"
                                        defaultChecked
                                    />
                                    <FieldLabel htmlFor="ds-notify-product">
                                        Product updates
                                    </FieldLabel>
                                </Field>
                                <Field orientation="horizontal">
                                    <Checkbox
                                        id="ds-notify-security"
                                        defaultChecked
                                    />
                                    <FieldLabel htmlFor="ds-notify-security">
                                        Security alerts
                                    </FieldLabel>
                                </Field>
                                <Field orientation="horizontal">
                                    <Checkbox id="ds-notify-marketing" />
                                    <FieldLabel htmlFor="ds-notify-marketing">
                                        Marketing email
                                    </FieldLabel>
                                </Field>
                            </FieldGroup>
                        </FieldSet>

                        <FieldSet>
                            <FieldLegend variant="label">Plan</FieldLegend>
                            <RadioGroup defaultValue="team" className="gap-3">
                                <Field orientation="horizontal">
                                    <RadioGroupItem
                                        value="starter"
                                        id="ds-plan-starter"
                                    />
                                    <FieldLabel htmlFor="ds-plan-starter">
                                        Starter
                                    </FieldLabel>
                                </Field>
                                <Field orientation="horizontal">
                                    <RadioGroupItem
                                        value="team"
                                        id="ds-plan-team"
                                    />
                                    <FieldLabel htmlFor="ds-plan-team">
                                        Team
                                    </FieldLabel>
                                </Field>
                                <Field orientation="horizontal">
                                    <RadioGroupItem
                                        value="enterprise"
                                        id="ds-plan-enterprise"
                                    />
                                    <FieldLabel htmlFor="ds-plan-enterprise">
                                        Enterprise
                                    </FieldLabel>
                                </Field>
                            </RadioGroup>
                        </FieldSet>

                        <FieldSet>
                            <FieldLegend variant="label">
                                Preferences
                            </FieldLegend>
                            <FieldGroup className="gap-3">
                                <Field orientation="horizontal">
                                    <FieldContent>
                                        <FieldTitle>Public profile</FieldTitle>
                                        <FieldDescription>
                                            Let teammates find you by name.
                                        </FieldDescription>
                                    </FieldContent>
                                    <Switch
                                        defaultChecked
                                        aria-label="Public profile"
                                    />
                                </Field>
                                <Field orientation="horizontal">
                                    <FieldContent>
                                        <FieldTitle>Usage analytics</FieldTitle>
                                        <FieldDescription>
                                            Help us improve the product.
                                        </FieldDescription>
                                    </FieldContent>
                                    <Switch aria-label="Usage analytics" />
                                </Field>
                            </FieldGroup>
                        </FieldSet>
                    </div>
                </Example>
            </ComponentSection>

            <ExampleGrid>
                <ComponentSection
                    title="Slider"
                    description="A controlled slider with a live value, useful for budgets, thresholds, and weights."
                >
                    <div className="space-y-3">
                        <div className="flex items-baseline justify-between gap-4">
                            <span className="text-sm font-medium">
                                Storage budget
                            </span>
                            <span className="font-mono text-sm text-muted-foreground tabular-nums">
                                {budget[0]} GB
                            </span>
                        </div>
                        <Slider
                            value={budget}
                            onValueChange={(value) =>
                                setBudget(
                                    typeof value === 'number'
                                        ? [value]
                                        : [...value],
                                )
                            }
                            min={0}
                            max={100}
                            step={1}
                            aria-label="Storage budget"
                        />
                        <div className="flex justify-between text-[11px] text-muted-foreground">
                            <span>0 GB</span>
                            <span>100 GB</span>
                        </div>
                    </div>
                </ComponentSection>

                <ComponentSection
                    title="One-time code"
                    description="Segmented input for verification codes and short tokens."
                >
                    <div className="space-y-3">
                        <InputOTP maxLength={6} aria-label="Verification code">
                            <InputOTPGroup>
                                <InputOTPSlot index={0} />
                                <InputOTPSlot index={1} />
                                <InputOTPSlot index={2} />
                            </InputOTPGroup>
                            <InputOTPSeparator />
                            <InputOTPGroup>
                                <InputOTPSlot index={3} />
                                <InputOTPSlot index={4} />
                                <InputOTPSlot index={5} />
                            </InputOTPGroup>
                        </InputOTP>
                        <p className="text-xs text-muted-foreground">
                            Paste a code from your authenticator or email.
                        </p>
                    </div>
                </ComponentSection>
            </ExampleGrid>

            <ComponentSection
                title="Date picker"
                description="A calendar in a popover for compact forms, plus the inline variant. Both keep keyboard support, outside days, and a clear selected state."
            >
                <Example
                    title="Popover trigger"
                    description="The common pattern: a button that opens the calendar."
                >
                    <Popover open={pickerOpen} onOpenChange={setPickerOpen}>
                        <PopoverTrigger
                            render={
                                <Button
                                    variant="outline"
                                    className="w-56 justify-start font-normal"
                                />
                            }
                        >
                            <CalendarIcon data-icon="inline-start" />
                            {date
                                ? date.toLocaleDateString('en-US', {
                                      month: 'long',
                                      day: 'numeric',
                                      year: 'numeric',
                                  })
                                : 'Pick a date'}
                        </PopoverTrigger>
                        <PopoverContent align="start" className="w-auto p-0">
                            <Calendar
                                mode="single"
                                selected={date}
                                onSelect={(next) => {
                                    setDate(next);
                                    setPickerOpen(false);
                                }}
                                defaultMonth={new Date(2026, 11, 1)}
                            />
                        </PopoverContent>
                    </Popover>
                </Example>

                <Example
                    title="Inline calendar"
                    description="Use it when the date is the primary task on the screen."
                >
                    <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
                        <Calendar
                            mode="single"
                            selected={date}
                            onSelect={setDate}
                            defaultMonth={new Date(2026, 11, 1)}
                            className="rounded-lg border"
                        />
                        <div className="space-y-3">
                            <div className="flex items-center gap-2 text-sm font-medium">
                                <CalendarIcon className="size-4 text-muted-foreground" />
                                Selected date
                            </div>
                            <p className="font-mono text-sm text-muted-foreground">
                                {date
                                    ? date.toLocaleDateString('en-US', {
                                          weekday: 'long',
                                          month: 'long',
                                          day: 'numeric',
                                          year: 'numeric',
                                      })
                                    : 'No date selected'}
                            </p>
                            <div className="rounded-lg border bg-muted/30 p-3 text-xs text-muted-foreground">
                                Use arrow keys to move between days. Press Enter
                                to select.
                            </div>
                        </div>
                    </div>
                </Example>
            </ComponentSection>

            <ComponentSection
                title="Composed form"
                description="A complete settings form: field sets, a responsive grid, a separator, and a right-aligned action."
            >
                <Example>
                    <form
                        className="max-w-2xl"
                        onSubmit={(event) => event.preventDefault()}
                    >
                        <FieldSet>
                            <FieldLegend>Project settings</FieldLegend>
                            <FieldDescription>
                                These details appear in the workspace switcher
                                and project header.
                            </FieldDescription>
                            <FieldGroup>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <Field>
                                        <FieldLabel htmlFor="ds-project-name">
                                            Project name
                                        </FieldLabel>
                                        <Input
                                            id="ds-project-name"
                                            defaultValue="Acme Website"
                                        />
                                    </Field>
                                    <Field>
                                        <FieldLabel htmlFor="ds-project-owner">
                                            Owner
                                        </FieldLabel>
                                        <Select
                                            items={teams}
                                            defaultValue="design"
                                        >
                                            <SelectTrigger
                                                id="ds-project-owner"
                                                className="w-full"
                                            >
                                                <SelectValue placeholder="Select an owner" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {teams.map((team) => (
                                                    <SelectItem
                                                        key={team.value}
                                                        value={team.value}
                                                    >
                                                        {team.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </Field>
                                </div>

                                <Field>
                                    <FieldLabel htmlFor="ds-project-description">
                                        Description
                                    </FieldLabel>
                                    <Textarea
                                        id="ds-project-description"
                                        defaultValue="Marketing site, docs, and the design system catalog."
                                    />
                                </Field>

                                <FieldSeparator />

                                <Field orientation="horizontal">
                                    <FieldContent>
                                        <FieldTitle>
                                            Require review before publish
                                        </FieldTitle>
                                        <FieldDescription>
                                            Editors can draft changes, but an
                                            admin must approve them.
                                        </FieldDescription>
                                    </FieldContent>
                                    <Switch
                                        defaultChecked
                                        aria-label="Require review before publish"
                                    />
                                </Field>

                                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                                    <Button type="button" variant="outline">
                                        Cancel
                                    </Button>
                                    <Button type="submit">
                                        <Check data-icon="inline-start" />
                                        Save changes
                                    </Button>
                                </div>
                            </FieldGroup>
                        </FieldSet>
                    </form>
                </Example>
            </ComponentSection>
        </>
    );
}
