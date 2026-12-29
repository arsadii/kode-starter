import * as React from 'react';
import {
    BookOpen,
    Cloud,
    CreditCard,
    FileText,
    LayoutDashboard,
    LifeBuoy,
    Plus,
    ShieldCheck,
    Sparkles,
    Users,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from '@/components/ui/accordion';
import {
    Breadcrumb,
    BreadcrumbEllipsis,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
    NavigationMenu,
    NavigationMenuContent,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    NavigationMenuTrigger,
} from '@/components/ui/navigation-menu';
import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from '@/components/ui/pagination';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

import { ComponentSection, DemoRow, Example, ExampleGrid } from './section';

const productLinks = [
    {
        title: 'Dashboard',
        description: 'Metrics, activity, and workspace health.',
        icon: LayoutDashboard,
        href: '#navigation',
    },
    {
        title: 'Team',
        description: 'Invite people and manage roles.',
        icon: Users,
        href: '#navigation',
    },
    {
        title: 'Billing',
        description: 'Plans, invoices, and payment methods.',
        icon: CreditCard,
        href: '#navigation',
    },
    {
        title: 'Security',
        description: 'Sessions, SSO, and audit events.',
        icon: ShieldCheck,
        href: '#navigation',
    },
] as const;

const resourceLinks = [
    { title: 'Documentation', icon: BookOpen, href: '#navigation' },
    { title: 'Guides', icon: FileText, href: '#navigation' },
    { title: 'Support', icon: LifeBuoy, href: '#navigation' },
    { title: 'Status', icon: Cloud, href: '#navigation' },
] as const;

const faqs = [
    {
        value: 'tokens',
        question: 'Can I change the visual style without touching components?',
        answer: 'Yes. Every component reads semantic tokens from globals.css. Update the token values once and the whole product follows, including dark mode.',
    },
    {
        value: 'themes',
        question: 'How does dark mode work?',
        answer: 'The theme provider toggles a class on the document root. Since components only reference semantic tokens, no component-level dark variants are required for color.',
    },
    {
        value: 'extend',
        question: 'What happens when I need a component that is not listed?',
        answer: 'Compose from the primitives here first. If a new component is genuinely needed, add it to components/ui so it inherits the same tokens, focus rings, and motion.',
    },
] as const;

export function Navigation() {
    const [open, setOpen] = React.useState(false);

    return (
        <>
            <ComponentSection
                title="Navigation menu"
                description="A top-level menu with rich panels. Triggers, links, and panels share focus, hover, and motion behavior."
            >
                <Example>
                    <NavigationMenu>
                        <NavigationMenuList>
                            <NavigationMenuItem>
                                <NavigationMenuTrigger>
                                    Product
                                </NavigationMenuTrigger>
                                <NavigationMenuContent>
                                    <ul className="grid w-[min(34rem,calc(100vw-4rem))] gap-1 p-1 sm:grid-cols-2">
                                        {productLinks.map((item) => (
                                            <li key={item.title}>
                                                <NavigationMenuLink
                                                    href={item.href}
                                                    className="items-start"
                                                >
                                                    <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md border bg-muted/50">
                                                        <item.icon className="size-4" />
                                                    </span>
                                                    <span className="flex flex-col gap-0.5">
                                                        <span className="text-sm font-medium">
                                                            {item.title}
                                                        </span>
                                                        <span className="text-xs text-muted-foreground">
                                                            {item.description}
                                                        </span>
                                                    </span>
                                                </NavigationMenuLink>
                                            </li>
                                        ))}
                                    </ul>
                                </NavigationMenuContent>
                            </NavigationMenuItem>
                            <NavigationMenuItem>
                                <NavigationMenuTrigger>
                                    Resources
                                </NavigationMenuTrigger>
                                <NavigationMenuContent>
                                    <ul className="grid w-64 gap-1 p-1">
                                        {resourceLinks.map((item) => (
                                            <li key={item.title}>
                                                <NavigationMenuLink
                                                    href={item.href}
                                                >
                                                    <item.icon className="size-4 text-muted-foreground" />
                                                    <span>{item.title}</span>
                                                </NavigationMenuLink>
                                            </li>
                                        ))}
                                    </ul>
                                </NavigationMenuContent>
                            </NavigationMenuItem>
                            <NavigationMenuItem>
                                <NavigationMenuLink
                                    href="#navigation"
                                    className="h-9 font-medium"
                                >
                                    Pricing
                                </NavigationMenuLink>
                            </NavigationMenuItem>
                        </NavigationMenuList>
                    </NavigationMenu>
                </Example>
            </ComponentSection>

            <ExampleGrid>
                <ComponentSection
                    title="Breadcrumbs"
                    description="Show location in the hierarchy, collapsing long trails with an ellipsis."
                >
                    <div className="space-y-4">
                        <Breadcrumb>
                            <BreadcrumbList>
                                <BreadcrumbItem>
                                    <BreadcrumbLink href="#navigation">
                                        Home
                                    </BreadcrumbLink>
                                </BreadcrumbItem>
                                <BreadcrumbSeparator />
                                <BreadcrumbItem>
                                    <BreadcrumbLink href="#navigation">
                                        Projects
                                    </BreadcrumbLink>
                                </BreadcrumbItem>
                                <BreadcrumbSeparator />
                                <BreadcrumbItem>
                                    <BreadcrumbPage>
                                        Design system
                                    </BreadcrumbPage>
                                </BreadcrumbItem>
                            </BreadcrumbList>
                        </Breadcrumb>

                        <Separator />

                        <Breadcrumb>
                            <BreadcrumbList>
                                <BreadcrumbItem>
                                    <BreadcrumbLink href="#navigation">
                                        Workspace
                                    </BreadcrumbLink>
                                </BreadcrumbItem>
                                <BreadcrumbSeparator />
                                <BreadcrumbItem>
                                    <BreadcrumbEllipsis />
                                </BreadcrumbItem>
                                <BreadcrumbSeparator />
                                <BreadcrumbItem>
                                    <BreadcrumbLink href="#navigation">
                                        Settings
                                    </BreadcrumbLink>
                                </BreadcrumbItem>
                                <BreadcrumbSeparator />
                                <BreadcrumbItem>
                                    <BreadcrumbPage>Members</BreadcrumbPage>
                                </BreadcrumbItem>
                            </BreadcrumbList>
                        </Breadcrumb>
                    </div>
                </ComponentSection>

                <ComponentSection
                    title="Pagination"
                    description="Page navigation for long result sets, with compact labels on small screens."
                >
                    <div className="space-y-4">
                        <Pagination>
                            <PaginationContent>
                                <PaginationItem>
                                    <PaginationPrevious href="#navigation" />
                                </PaginationItem>
                                <PaginationItem>
                                    <PaginationLink href="#navigation" isActive>
                                        1
                                    </PaginationLink>
                                </PaginationItem>
                                <PaginationItem>
                                    <PaginationLink href="#navigation">
                                        2
                                    </PaginationLink>
                                </PaginationItem>
                                <PaginationItem>
                                    <PaginationLink href="#navigation">
                                        3
                                    </PaginationLink>
                                </PaginationItem>
                                <PaginationItem>
                                    <PaginationEllipsis />
                                </PaginationItem>
                                <PaginationItem>
                                    <PaginationNext href="#navigation" />
                                </PaginationItem>
                            </PaginationContent>
                        </Pagination>
                        <p className="text-center text-xs text-muted-foreground">
                            Showing 1–10 of 84 results
                        </p>
                    </div>
                </ComponentSection>
            </ExampleGrid>

            <ComponentSection
                title="Accordion"
                description="Progressive disclosure for FAQs, advanced settings, and dense documentation."
            >
                <Example>
                    <Accordion defaultValue={['tokens']}>
                        {faqs.map((faq) => (
                            <AccordionItem key={faq.value} value={faq.value}>
                                <AccordionTrigger>
                                    {faq.question}
                                </AccordionTrigger>
                                <AccordionContent>
                                    <p className="text-muted-foreground">
                                        {faq.answer}
                                    </p>
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                </Example>
            </ComponentSection>

            <ComponentSection
                title="Tabs"
                description="Peer views that swap in place. Labels stay short; each panel owns its own content and state."
            >
                <Example>
                    <Tabs defaultValue="overview" className="max-w-xl">
                        <TabsList>
                            <TabsTrigger value="overview">Overview</TabsTrigger>
                            <TabsTrigger value="activity">Activity</TabsTrigger>
                            <TabsTrigger value="settings">Settings</TabsTrigger>
                        </TabsList>
                        <TabsContent value="overview">
                            <div className="rounded-lg border bg-card p-4">
                                <p className="text-sm font-medium">
                                    Workspace overview
                                </p>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Metrics, members, and recent changes for
                                    this workspace.
                                </p>
                            </div>
                        </TabsContent>
                        <TabsContent value="activity">
                            <div className="rounded-lg border bg-card p-4">
                                <p className="text-sm font-medium">
                                    Recent activity
                                </p>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    A chronological feed of changes made by your
                                    team.
                                </p>
                            </div>
                        </TabsContent>
                        <TabsContent value="settings">
                            <div className="rounded-lg border bg-card p-4">
                                <p className="text-sm font-medium">
                                    Workspace settings
                                </p>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Name, region, and defaults shared by every
                                    member.
                                </p>
                            </div>
                        </TabsContent>
                    </Tabs>
                </Example>
            </ComponentSection>

            <ComponentSection
                title="Collapsible"
                description="A single disclosure region for progressive detail inside a card or settings row."
            >
                <Collapsible open={open} onOpenChange={setOpen}>
                    <div className="rounded-lg border bg-card">
                        <div className="flex items-center justify-between gap-3 p-3">
                            <div className="flex items-center gap-2.5">
                                <span className="flex size-8 items-center justify-center rounded-md border bg-muted/50">
                                    <Sparkles className="size-4" />
                                </span>
                                <div>
                                    <p className="text-sm font-medium">
                                        Advanced options
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {open ? 'Visible' : 'Hidden by default'}
                                    </p>
                                </div>
                            </div>
                            <CollapsibleTrigger
                                render={<Button variant="ghost" size="sm" />}
                            >
                                {open ? 'Hide' : 'Show'}
                            </CollapsibleTrigger>
                        </div>
                        <CollapsibleContent>
                            <Separator />
                            <div className="space-y-3 p-3">
                                <DemoRow className="justify-between">
                                    <span className="text-sm text-muted-foreground">
                                        Include drafts
                                    </span>
                                    <Badge variant="outline">Optional</Badge>
                                </DemoRow>
                                <DemoRow className="justify-between">
                                    <span className="text-sm text-muted-foreground">
                                        Notify members
                                    </span>
                                    <Button variant="outline" size="xs">
                                        <Plus data-icon="inline-start" />
                                        Add
                                    </Button>
                                </DemoRow>
                            </div>
                        </CollapsibleContent>
                    </div>
                </Collapsible>
            </ComponentSection>
        </>
    );
}
