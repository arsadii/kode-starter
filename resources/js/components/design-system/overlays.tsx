import * as React from 'react';
import {
    ArrowRight,
    Calendar,
    Check,
    ChevronDown,
    CircleHelp,
    Command as CommandIcon,
    CreditCard,
    FileText,
    GitBranch,
    LayoutDashboard,
    LogOut,
    Mail,
    Search,
    Settings,
    Sparkles,
    Trash2,
    User,
} from 'lucide-react';
import { toast } from 'sonner';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogMedia,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    CommandDialog,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandSeparator,
    CommandShortcut,
} from '@/components/ui/command';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuShortcut,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Drawer,
    DrawerClose,
    DrawerContent,
    DrawerDescription,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
    DrawerTrigger,
} from '@/components/ui/drawer';
import {
    HoverCard,
    HoverCardContent,
    HoverCardTrigger,
} from '@/components/ui/hover-card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';
import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';

import { ComponentSection, DemoRow, Example, ExampleGrid } from './section';

const commandGroups = [
    {
        label: 'Navigate',
        items: [
            { icon: Search, label: 'Search', shortcut: '⌘K' },
            { icon: Settings, label: 'Settings', shortcut: '⌘,' },
            { icon: FileText, label: 'Documentation', shortcut: '⌘D' },
        ],
    },
    {
        label: 'Account',
        items: [
            { icon: User, label: 'Profile', shortcut: '⌘P' },
            { icon: CreditCard, label: 'Billing', shortcut: '⌘B' },
        ],
    },
] as const;

export function Overlays() {
    const [commandOpen, setCommandOpen] = React.useState(false);
    const [popoverOpen, setPopoverOpen] = React.useState(false);

    return (
        <>
            <ExampleGrid>
                <ComponentSection
                    title="Dialog"
                    description="A centered, modal task surface. Focus is trapped and Escape closes the dialog."
                >
                    <Dialog>
                        <DialogTrigger render={<Button>Open dialog</Button>} />
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Edit profile</DialogTitle>
                                <DialogDescription>
                                    Update the details teammates see when they
                                    mention you.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="ds-dialog-name">
                                        Display name
                                    </Label>
                                    <Input
                                        id="ds-dialog-name"
                                        defaultValue="Ada Lovelace"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="ds-dialog-email">
                                        Email
                                    </Label>
                                    <Input
                                        id="ds-dialog-email"
                                        type="email"
                                        defaultValue="ada@acme.dev"
                                    />
                                </div>
                            </div>
                            <DialogFooter>
                                <DialogClose
                                    render={<Button variant="outline" />}
                                >
                                    Cancel
                                </DialogClose>
                                <Button
                                    onClick={() =>
                                        toast.success('Profile updated', {
                                            description:
                                                'Your changes are visible to the workspace.',
                                        })
                                    }
                                >
                                    <Check data-icon="inline-start" />
                                    Save changes
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </ComponentSection>

                <ComponentSection
                    title="Alert dialog"
                    description="A blocking confirmation for destructive or irreversible actions."
                >
                    <AlertDialog>
                        <AlertDialogTrigger
                            render={<Button variant="destructive" />}
                        >
                            <Trash2 data-icon="inline-start" />
                            Delete project
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogMedia className="bg-destructive/10 text-destructive">
                                    <Trash2 />
                                </AlertDialogMedia>
                                <AlertDialogTitle>
                                    Delete this project?
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                    This removes every page, asset, and draft.
                                    Members will lose access immediately. This
                                    cannot be undone.
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction variant="destructive">
                                    Delete project
                                </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </ComponentSection>
            </ExampleGrid>

            <ExampleGrid>
                <ComponentSection
                    title="Sheet"
                    description="A side panel for filters, details, and mobile navigation."
                >
                    <Sheet>
                        <SheetTrigger render={<Button variant="outline" />}>
                            Open sheet
                        </SheetTrigger>
                        <SheetContent
                            side="right"
                            className="w-full sm:max-w-sm"
                        >
                            <SheetHeader>
                                <SheetTitle>Filters</SheetTitle>
                                <SheetDescription>
                                    Narrow the results without leaving the page.
                                </SheetDescription>
                            </SheetHeader>
                            <div className="space-y-5 px-4">
                                <div className="space-y-2">
                                    <Label htmlFor="ds-sheet-status">
                                        Status
                                    </Label>
                                    <Input
                                        id="ds-sheet-status"
                                        placeholder="Active, invited, away"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="ds-sheet-role">Role</Label>
                                    <Input
                                        id="ds-sheet-role"
                                        placeholder="Design, engineering"
                                    />
                                </div>
                                <Separator />
                                <div className="flex flex-wrap gap-2">
                                    <Badge variant="secondary">Active</Badge>
                                    <Badge variant="outline">Invited</Badge>
                                    <Badge variant="ghost">Away</Badge>
                                </div>
                            </div>
                            <SheetFooter>
                                <SheetClose
                                    render={<Button variant="outline" />}
                                >
                                    Reset
                                </SheetClose>
                                <SheetClose render={<Button />}>
                                    Apply filters
                                </SheetClose>
                            </SheetFooter>
                        </SheetContent>
                    </Sheet>
                </ComponentSection>

                <ComponentSection
                    title="Drawer"
                    description="A bottom sheet with a swipe handle, tuned for touch and small screens."
                >
                    <Drawer showSwipeHandle>
                        <DrawerTrigger render={<Button variant="outline" />}>
                            Open drawer
                        </DrawerTrigger>
                        <DrawerContent>
                            <DrawerHeader>
                                <DrawerTitle>Quick actions</DrawerTitle>
                                <DrawerDescription>
                                    Common tasks, one tap away. Swipe down or
                                    press Escape to dismiss.
                                </DrawerDescription>
                            </DrawerHeader>
                            <div className="space-y-2 px-4 pb-2">
                                {[
                                    {
                                        icon: Calendar,
                                        label: 'Schedule a review',
                                    },
                                    { icon: Mail, label: 'Send an update' },
                                    {
                                        icon: GitBranch,
                                        label: 'Connect a repository',
                                    },
                                ].map((action) => (
                                    <button
                                        key={action.label}
                                        type="button"
                                        className="flex w-full items-center gap-3 rounded-lg border bg-card p-3 text-left text-sm transition-colors hover:bg-muted"
                                    >
                                        <action.icon className="size-4 text-muted-foreground" />
                                        {action.label}
                                        <ArrowRight className="ml-auto size-4 text-muted-foreground" />
                                    </button>
                                ))}
                            </div>
                            <DrawerFooter>
                                <DrawerClose
                                    render={<Button variant="outline" />}
                                >
                                    Close
                                </DrawerClose>
                            </DrawerFooter>
                        </DrawerContent>
                    </Drawer>
                </ComponentSection>
            </ExampleGrid>

            <ExampleGrid>
                <ComponentSection
                    title="Popover"
                    description="Non-modal content anchored to a trigger, dismissible from anywhere outside."
                >
                    <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
                        <PopoverTrigger render={<Button variant="outline" />}>
                            Filter results
                        </PopoverTrigger>
                        <PopoverContent
                            align="start"
                            className="w-64 space-y-3"
                        >
                            <div className="space-y-1">
                                <p className="text-sm font-medium">Status</p>
                                <p className="text-xs text-muted-foreground">
                                    Choose which members to include.
                                </p>
                            </div>
                            <div className="space-y-2">
                                {['Active', 'Invited', 'Away'].map((status) => (
                                    <label
                                        key={status}
                                        className="flex items-center justify-between gap-3 rounded-md border px-2.5 py-2 text-sm"
                                    >
                                        {status}
                                        <input
                                            type="checkbox"
                                            defaultChecked={status === 'Active'}
                                            className="size-4 accent-primary"
                                        />
                                    </label>
                                ))}
                            </div>
                            <Button
                                size="sm"
                                className="w-full"
                                onClick={() => setPopoverOpen(false)}
                            >
                                Apply
                            </Button>
                        </PopoverContent>
                    </Popover>
                </ComponentSection>

                <ComponentSection
                    title="Hover card"
                    description="A rich preview on hover or focus. Keep it supplementary, never essential."
                >
                    <div className="flex flex-wrap items-center gap-4">
                        <HoverCard>
                            <HoverCardTrigger
                                render={
                                    <Button
                                        variant="link"
                                        className="h-auto p-0 font-medium"
                                    />
                                }
                            >
                                @ada
                            </HoverCardTrigger>
                            <HoverCardContent align="start" className="w-72">
                                <div className="flex items-start gap-3">
                                    <Avatar>
                                        <AvatarFallback>AL</AvatarFallback>
                                    </Avatar>
                                    <div className="space-y-1">
                                        <p className="text-sm font-medium">
                                            Ada Lovelace
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Design lead · London
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Building the design system and the
                                            docs around it.
                                        </p>
                                    </div>
                                </div>
                            </HoverCardContent>
                        </HoverCard>

                        <Tooltip>
                            <TooltipTrigger
                                render={
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        aria-label="Billing"
                                    />
                                }
                            >
                                <CreditCard />
                            </TooltipTrigger>
                            <TooltipContent>
                                Billing and invoices
                            </TooltipContent>
                        </Tooltip>
                    </div>
                </ComponentSection>
            </ExampleGrid>

            <ComponentSection
                title="Dropdown menu"
                description="Grouped commands, checkbox items, radio choices, and a submenu."
            >
                <Example>
                    <DropdownMenu>
                        <DropdownMenuTrigger
                            render={<Button variant="outline" />}
                        >
                            Open menu
                            <ChevronDown data-icon="inline-end" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="w-56">
                            <DropdownMenuLabel>My workspace</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem>
                                <LayoutDashboard className="size-4" />
                                Overview
                                <DropdownMenuShortcut>⌘1</DropdownMenuShortcut>
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                                <Settings className="size-4" />
                                Settings
                                <DropdownMenuShortcut>⌘,</DropdownMenuShortcut>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuCheckboxItem defaultChecked>
                                Show archived
                            </DropdownMenuCheckboxItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuLabel>Density</DropdownMenuLabel>
                            <DropdownMenuRadioGroup defaultValue="comfortable">
                                <DropdownMenuRadioItem value="compact">
                                    Compact
                                </DropdownMenuRadioItem>
                                <DropdownMenuRadioItem value="comfortable">
                                    Comfortable
                                </DropdownMenuRadioItem>
                            </DropdownMenuRadioGroup>
                            <DropdownMenuSeparator />
                            <DropdownMenuSub>
                                <DropdownMenuSubTrigger>
                                    <CircleHelp className="size-4" />
                                    Help
                                </DropdownMenuSubTrigger>
                                <DropdownMenuSubContent>
                                    <DropdownMenuItem>
                                        Documentation
                                    </DropdownMenuItem>
                                    <DropdownMenuItem>
                                        Contact support
                                    </DropdownMenuItem>
                                </DropdownMenuSubContent>
                            </DropdownMenuSub>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem variant="destructive">
                                <LogOut className="size-4" />
                                Sign out
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </Example>
            </ComponentSection>

            <ComponentSection
                title="Tooltip"
                description="Text that labels or explains a control on hover and keyboard focus. Never put essential information or interactive content inside one."
            >
                <Example>
                    <DemoRow>
                        <Tooltip>
                            <TooltipTrigger
                                render={<Button variant="outline" />}
                            >
                                <Settings data-icon="inline-start" />
                                Hover or focus me
                            </TooltipTrigger>
                            <TooltipContent>
                                Open workspace settings
                            </TooltipContent>
                        </Tooltip>
                        <Tooltip>
                            <TooltipTrigger
                                render={
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        aria-label="Copy invite link"
                                    />
                                }
                            >
                                <Check />
                            </TooltipTrigger>
                            <TooltipContent side="bottom">
                                Copy invite link
                            </TooltipContent>
                        </Tooltip>
                        <Tooltip>
                            <TooltipTrigger
                                render={
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        aria-label="Deploy"
                                        disabled
                                    />
                                }
                            >
                                <GitBranch />
                            </TooltipTrigger>
                            <TooltipContent>
                                Connect a repository first
                            </TooltipContent>
                        </Tooltip>
                    </DemoRow>
                </Example>
            </ComponentSection>

            <ComponentSection
                title="Command palette"
                description="A searchable launcher that combines groups, shortcuts, and empty states."
            >
                <Example>
                    <DemoRow>
                        <Button onClick={() => setCommandOpen(true)}>
                            <CommandIcon data-icon="inline-start" />
                            Open command palette
                        </Button>
                        <span className="text-xs text-muted-foreground">
                            or press ⌘K in the app shell
                        </span>
                    </DemoRow>

                    <CommandDialog
                        open={commandOpen}
                        onOpenChange={setCommandOpen}
                        title="Command palette"
                        description="Search commands and navigate quickly."
                    >
                        <CommandInput placeholder="Type a command or search..." />
                        <CommandList>
                            <CommandEmpty>No results found.</CommandEmpty>
                            {commandGroups.map((group) => (
                                <CommandGroup
                                    key={group.label}
                                    heading={group.label}
                                >
                                    {group.items.map((item) => (
                                        <CommandItem
                                            key={item.label}
                                            value={item.label}
                                            onSelect={() => {
                                                setCommandOpen(false);
                                                toast(
                                                    `Selected ${item.label.toLowerCase()}`,
                                                );
                                            }}
                                        >
                                            <item.icon />
                                            {item.label}
                                            <CommandShortcut>
                                                {item.shortcut}
                                            </CommandShortcut>
                                        </CommandItem>
                                    ))}
                                </CommandGroup>
                            ))}
                            <CommandSeparator />
                            <CommandGroup heading="Create">
                                <CommandItem
                                    value="new project"
                                    onSelect={() => setCommandOpen(false)}
                                >
                                    <Sparkles />
                                    New project
                                    <CommandShortcut>⌘N</CommandShortcut>
                                </CommandItem>
                            </CommandGroup>
                        </CommandList>
                    </CommandDialog>
                </Example>
            </ComponentSection>
        </>
    );
}
