import {
    ArrowRight,
    Bold,
    Check,
    ChevronDown,
    Download,
    Italic,
    Plus,
    Star,
    Trash2,
    Underline,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    ButtonGroup,
    ButtonGroupSeparator,
    ButtonGroupText,
} from '@/components/ui/button-group';
import { Spinner } from '@/components/ui/spinner';
import { Toggle } from '@/components/ui/toggle';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Separator } from '@/components/ui/separator';

import { ComponentSection, DemoRow, Example, ExampleGrid } from './section';

export function Actions() {
    return (
        <>
            <ComponentSection
                title="Buttons"
                description="Six variants and five sizes cover primary actions, secondary actions, destructive work, and compact toolbars."
            >
                <Example
                    title="Variants"
                    description="Hover, focus, and disabled states are built in."
                >
                    <DemoRow>
                        <Button>Primary</Button>
                        <Button variant="secondary">Secondary</Button>
                        <Button variant="outline">Outline</Button>
                        <Button variant="ghost">Ghost</Button>
                        <Button variant="destructive">
                            <Trash2 data-icon="inline-start" />
                            Delete
                        </Button>
                        <Button variant="link">
                            Learn more
                            <ArrowRight data-icon="inline-end" />
                        </Button>
                    </DemoRow>
                </Example>

                <Example
                    title="Sizes and states"
                    description="Use the smallest size that preserves a comfortable target."
                >
                    <div className="space-y-4">
                        <DemoRow>
                            <Button size="xs">Extra small</Button>
                            <Button size="sm">Small</Button>
                            <Button>Default</Button>
                            <Button size="lg">Large</Button>
                        </DemoRow>
                        <DemoRow>
                            <Button disabled>Disabled</Button>
                            <Button variant="outline" disabled>
                                <Spinner data-icon="inline-start" />
                                Loading
                            </Button>
                            <Button size="icon" aria-label="Add item">
                                <Plus />
                            </Button>
                            <Button
                                size="icon-sm"
                                variant="outline"
                                aria-label="Star item"
                            >
                                <Star />
                            </Button>
                            <Button
                                size="icon-xs"
                                variant="ghost"
                                aria-label="Download item"
                            >
                                <Download />
                            </Button>
                        </DemoRow>
                        <DemoRow>
                            <Button render={<a href="#actions" />}>
                                Link button
                                <ArrowRight data-icon="inline-end" />
                            </Button>
                            <Button
                                variant="outline"
                                render={<a href="#actions" />}
                            >
                                Outline link
                            </Button>
                        </DemoRow>
                    </div>
                </Example>
            </ComponentSection>

            <ExampleGrid>
                <ComponentSection
                    title="Button groups"
                    description="Group related actions so the row reads as one control."
                >
                    <div className="space-y-4">
                        <ButtonGroup>
                            <Button variant="outline">Day</Button>
                            <Button variant="outline">Week</Button>
                            <Button variant="outline">Month</Button>
                        </ButtonGroup>
                        <ButtonGroup>
                            <ButtonGroupText>
                                <Download className="size-4" />
                                Export
                            </ButtonGroupText>
                            <ButtonGroupSeparator />
                            <Button
                                variant="outline"
                                size="icon"
                                aria-label="More export options"
                            >
                                <ChevronDown />
                            </Button>
                        </ButtonGroup>
                        <ButtonGroup orientation="vertical">
                            <Button variant="outline" size="sm">
                                Top
                            </Button>
                            <Button variant="outline" size="sm">
                                Middle
                            </Button>
                            <Button variant="outline" size="sm">
                                Bottom
                            </Button>
                        </ButtonGroup>
                    </div>
                </ComponentSection>

                <ComponentSection
                    title="Badges"
                    description="Compact status labels for counts, states, and metadata."
                >
                    <div className="space-y-4">
                        <DemoRow>
                            <Badge>Default</Badge>
                            <Badge variant="secondary">Secondary</Badge>
                            <Badge variant="outline">Outline</Badge>
                            <Badge variant="destructive">Destructive</Badge>
                            <Badge variant="ghost">Ghost</Badge>
                            <Badge variant="link">Link</Badge>
                        </DemoRow>
                        <Separator />
                        <DemoRow>
                            <Badge variant="outline">
                                <Check data-icon="inline-start" />
                                Verified
                            </Badge>
                            <Badge variant="secondary">
                                <Star data-icon="inline-start" />
                                Pro
                            </Badge>
                            <Badge variant="destructive">3 failures</Badge>
                            <Badge variant="outline">
                                <span className="size-1.5 rounded-full bg-chart-2" />
                                Syncing
                            </Badge>
                        </DemoRow>
                    </div>
                </ComponentSection>
            </ExampleGrid>

            <ComponentSection
                title="Toggles"
                description="Toggle controls keep a two-state action visible. Toggle groups collect formatting or view options."
            >
                <Example>
                    <div className="space-y-6">
                        <div className="space-y-2">
                            <p className="text-xs font-medium text-muted-foreground">
                                Standalone
                            </p>
                            <DemoRow>
                                <Toggle aria-label="Toggle star">
                                    <Star className="size-4" />
                                    Star
                                </Toggle>
                                <Toggle
                                    variant="outline"
                                    aria-label="Toggle favorite"
                                    defaultPressed
                                >
                                    <Star className="size-4" />
                                    Favorite
                                </Toggle>
                            </DemoRow>
                        </div>

                        <Separator />

                        <div className="space-y-2">
                            <p className="text-xs font-medium text-muted-foreground">
                                Toggle group
                            </p>
                            <ToggleGroup
                                multiple
                                defaultValue={['bold']}
                                aria-label="Text formatting"
                            >
                                <ToggleGroupItem value="bold" aria-label="Bold">
                                    <Bold />
                                </ToggleGroupItem>
                                <ToggleGroupItem
                                    value="italic"
                                    aria-label="Italic"
                                >
                                    <Italic />
                                </ToggleGroupItem>
                                <ToggleGroupItem
                                    value="underline"
                                    aria-label="Underline"
                                >
                                    <Underline />
                                </ToggleGroupItem>
                            </ToggleGroup>
                        </div>
                    </div>
                </Example>
            </ComponentSection>
        </>
    );
}
