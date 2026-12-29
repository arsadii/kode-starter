import {
    CircleAlert,
    Info,
    Inbox,
    Plus,
    RefreshCw,
    Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';

import {
    Alert,
    AlertAction,
    AlertDescription,
    AlertTitle,
} from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
    Empty,
    EmptyContent,
    EmptyDescription,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle,
} from '@/components/ui/empty';
import {
    Progress,
    ProgressLabel,
    ProgressValue,
} from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';

import { ComponentSection, Example, ExampleGrid } from './section';

export function Feedback() {
    return (
        <>
            <ComponentSection
                title="Alerts"
                description="Inline messages for context, warnings, and destructive outcomes, with an optional action."
            >
                <div className="space-y-3">
                    <Alert>
                        <Info />
                        <AlertTitle>New workspace settings</AlertTitle>
                        <AlertDescription>
                            Admins can now require review before a change is
                            published.
                        </AlertDescription>
                    </Alert>
                    <Alert>
                        <RefreshCw />
                        <AlertTitle>Sync in progress</AlertTitle>
                        <AlertDescription>
                            We are importing your latest items. This usually
                            takes less than a minute.
                        </AlertDescription>
                        <AlertAction>
                            <Button variant="outline" size="sm">
                                View log
                            </Button>
                        </AlertAction>
                    </Alert>
                    <Alert variant="destructive">
                        <CircleAlert />
                        <AlertTitle>Payment method declined</AlertTitle>
                        <AlertDescription>
                            Update your billing details to avoid an interruption
                            at the end of the billing period.
                        </AlertDescription>
                        <AlertAction>
                            <Button variant="outline" size="sm">
                                Update billing
                            </Button>
                        </AlertAction>
                    </Alert>
                </div>
            </ComponentSection>

            <ExampleGrid>
                <ComponentSection
                    title="Empty state"
                    description="A quiet starting point that explains what is missing and offers one clear next step."
                >
                    <Empty className="border">
                        <EmptyHeader>
                            <EmptyMedia variant="icon">
                                <Inbox />
                            </EmptyMedia>
                            <EmptyTitle>No projects yet</EmptyTitle>
                            <EmptyDescription>
                                Create your first project to organize pages,
                                content, and experiments.
                            </EmptyDescription>
                        </EmptyHeader>
                        <EmptyContent>
                            <Button>
                                <Plus data-icon="inline-start" />
                                New project
                            </Button>
                        </EmptyContent>
                    </Empty>
                </ComponentSection>

                <ComponentSection
                    title="Progress"
                    description="Determinate progress for uploads, onboarding, and quota usage."
                >
                    <div className="space-y-6">
                        <Progress value={64} className="w-full">
                            <ProgressLabel>Storage used</ProgressLabel>
                            <ProgressValue />
                        </Progress>
                        <Progress value={100} className="w-full">
                            <ProgressLabel>Profile complete</ProgressLabel>
                            <ProgressValue />
                        </Progress>
                        <Progress value={28} className="w-full">
                            <ProgressLabel>Monthly goal</ProgressLabel>
                            <ProgressValue />
                        </Progress>
                    </div>
                </ComponentSection>
            </ExampleGrid>

            <ComponentSection
                title="Loading"
                description="Skeletons preserve layout while data loads. Spinners communicate short, indeterminate work."
            >
                <Example>
                    <div className="grid gap-6 lg:grid-cols-2">
                        <div className="space-y-4 rounded-lg border p-4">
                            <div className="flex items-center gap-3">
                                <Skeleton className="size-10 rounded-full" />
                                <div className="flex-1 space-y-2">
                                    <Skeleton className="h-3 w-2/5" />
                                    <Skeleton className="h-3 w-1/3" />
                                </div>
                            </div>
                            <Separator />
                            <div className="space-y-2">
                                <Skeleton className="h-3 w-full" />
                                <Skeleton className="h-3 w-11/12" />
                                <Skeleton className="h-3 w-3/4" />
                            </div>
                        </div>

                        <div className="flex flex-col items-start justify-center gap-4 rounded-lg border bg-muted/20 p-4">
                            <Button disabled>
                                <Spinner data-icon="inline-start" />
                                Saving changes
                            </Button>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Spinner />
                                Loading activity...
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Spinners are announced as loading with an
                                accessible label.
                            </p>
                        </div>
                    </div>
                </Example>
            </ComponentSection>

            <ComponentSection
                title="Toasts"
                description="Transient confirmations appear in the corner through the global Toaster."
            >
                <Example>
                    <div className="flex flex-wrap gap-2">
                        <Button
                            variant="outline"
                            onClick={() =>
                                toast.success('Changes saved', {
                                    description:
                                        'Your project settings are up to date.',
                                })
                            }
                        >
                            <Sparkles data-icon="inline-start" />
                            Show success
                        </Button>
                        <Button
                            variant="outline"
                            onClick={() =>
                                toast('Event created', {
                                    description:
                                        'Monday, December 7 at 9:00 AM.',
                                })
                            }
                        >
                            Show default
                        </Button>
                        <Button
                            variant="outline"
                            onClick={() =>
                                toast.error('Could not publish', {
                                    description:
                                        'Check the highlighted fields and try again.',
                                })
                            }
                        >
                            Show error
                        </Button>
                    </div>
                </Example>
            </ComponentSection>
        </>
    );
}
