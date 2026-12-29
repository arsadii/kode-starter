import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

import { useItems } from '@/providers/items-provider';
import {
    itemCategoryValues,
    itemFormSchema,
    itemPriorityValues,
    itemStatusValues,
    itemToFormValues,
    type ItemFormValues,
} from '@/lib/mock/item-schema';
import {
    itemOwners,
    statusMeta,
    priorityMeta,
    type Item,
} from '@/lib/mock/items';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    Field,
    FieldError,
    FieldGroup,
    FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

type ItemFormDialogProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    item?: Item | null;
    onSaved?: (item: Item) => void;
};

const CUSTOM_OWNER = 'custom';

function ownerValue(values: ItemFormValues): string {
    const match = itemOwners.find((owner) => owner.email === values.ownerEmail);
    return match?.email ?? CUSTOM_OWNER;
}

export function ItemFormDialog({
    open,
    onOpenChange,
    item,
    onSaved,
}: ItemFormDialogProps) {
    const { createItem, updateItem } = useItems();
    const [isSaving, setIsSaving] = React.useState(false);
    const isEdit = Boolean(item);

    const form = useForm<ItemFormValues>({
        resolver: zodResolver(itemFormSchema),
        defaultValues: itemToFormValues(item),
        mode: 'onBlur',
    });

    React.useEffect(() => {
        if (open) {
            form.reset(itemToFormValues(item));
        }
    }, [form, item, open]);

    const ownerEmail = form.watch('ownerEmail');
    const selectedOwner = ownerValue({ ...form.getValues(), ownerEmail });

    function handlePresetOwner(email: string) {
        if (email === CUSTOM_OWNER) {
            form.setValue('ownerName', '');
            form.setValue('ownerEmail', '');
            return;
        }
        const owner = itemOwners.find((entry) => entry.email === email);
        if (!owner) return;
        form.setValue('ownerName', owner.name, { shouldValidate: true });
        form.setValue('ownerEmail', owner.email, { shouldValidate: true });
    }

    async function onSubmit(values: ItemFormValues) {
        setIsSaving(true);
        await new Promise((resolve) => setTimeout(resolve, 400));
        const { ownerName, ownerEmail, ...itemValues } = values;
        const owner = {
            name: ownerName,
            email: ownerEmail,
            initials: ownerName
                .split(/\s+/)
                .filter(Boolean)
                .slice(0, 2)
                .map((part) => part[0]?.toUpperCase() ?? '')
                .join(''),
            avatarColor: itemOwners.find((entry) => entry.email === ownerEmail)
                ?.avatarColor,
        };

        if (item) {
            updateItem(item.id, { ...itemValues, owner });
            toast.success('Item updated', { description: values.name });
            onSaved?.({
                ...item,
                ...itemValues,
                owner,
                updatedAt: new Date().toISOString(),
            });
        } else {
            const created = createItem({ ...itemValues, owner });
            toast.success('Item created', { description: created.name });
            onSaved?.(created);
        }

        setIsSaving(false);
        onOpenChange(false);
        form.reset(itemToFormValues(null));
    }

    return (
        <Dialog
            open={open}
            onOpenChange={(next) => !isSaving && onOpenChange(next)}
        >
            <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>
                        {isEdit ? 'Edit item' : 'New item'}
                    </DialogTitle>
                    <DialogDescription>
                        {isEdit
                            ? 'Update the details for this work item.'
                            : 'Track a piece of work for your team. Everything is stored in this session.'}
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
                    <FieldGroup>
                        <Field
                            data-invalid={Boolean(form.formState.errors.name)}
                        >
                            <FieldLabel htmlFor="item-name">Name</FieldLabel>
                            <Input
                                id="item-name"
                                placeholder="e.g. Ship onboarding checklist"
                                aria-invalid={Boolean(
                                    form.formState.errors.name,
                                )}
                                {...form.register('name')}
                            />
                            <FieldError errors={[form.formState.errors.name]} />
                        </Field>

                        <Field
                            data-invalid={Boolean(
                                form.formState.errors.description,
                            )}
                        >
                            <FieldLabel htmlFor="item-description">
                                Description
                            </FieldLabel>
                            <Textarea
                                id="item-description"
                                rows={3}
                                placeholder="What needs to happen, and what does done look like?"
                                aria-invalid={Boolean(
                                    form.formState.errors.description,
                                )}
                                {...form.register('description')}
                            />
                            <FieldError
                                errors={[form.formState.errors.description]}
                            />
                        </Field>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field
                                data-invalid={Boolean(
                                    form.formState.errors.status,
                                )}
                            >
                                <FieldLabel htmlFor="item-status">
                                    Status
                                </FieldLabel>
                                <Select
                                    value={form.watch('status')}
                                    onValueChange={(value) =>
                                        form.setValue(
                                            'status',
                                            value as ItemFormValues['status'],
                                        )
                                    }
                                >
                                    <SelectTrigger
                                        id="item-status"
                                        className="w-full"
                                    >
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {itemStatusValues.map((value) => (
                                            <SelectItem
                                                key={value}
                                                value={value}
                                            >
                                                {statusMeta[value].label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </Field>

                            <Field
                                data-invalid={Boolean(
                                    form.formState.errors.priority,
                                )}
                            >
                                <FieldLabel htmlFor="item-priority">
                                    Priority
                                </FieldLabel>
                                <Select
                                    value={form.watch('priority')}
                                    onValueChange={(value) =>
                                        form.setValue(
                                            'priority',
                                            value as ItemFormValues['priority'],
                                        )
                                    }
                                >
                                    <SelectTrigger
                                        id="item-priority"
                                        className="w-full"
                                    >
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {itemPriorityValues.map((value) => (
                                            <SelectItem
                                                key={value}
                                                value={value}
                                            >
                                                {priorityMeta[value].label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </Field>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field
                                data-invalid={Boolean(
                                    form.formState.errors.category,
                                )}
                            >
                                <FieldLabel htmlFor="item-category">
                                    Category
                                </FieldLabel>
                                <Select
                                    value={form.watch('category')}
                                    onValueChange={(value) =>
                                        form.setValue(
                                            'category',
                                            value as ItemFormValues['category'],
                                        )
                                    }
                                >
                                    <SelectTrigger
                                        id="item-category"
                                        className="w-full"
                                    >
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {itemCategoryValues.map((value) => (
                                            <SelectItem
                                                key={value}
                                                value={value}
                                            >
                                                {value}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </Field>

                            <Field
                                data-invalid={Boolean(
                                    form.formState.errors.dueDate,
                                )}
                            >
                                <FieldLabel htmlFor="item-due-date">
                                    Due date
                                </FieldLabel>
                                <Input
                                    id="item-due-date"
                                    type="date"
                                    aria-invalid={Boolean(
                                        form.formState.errors.dueDate,
                                    )}
                                    {...form.register('dueDate')}
                                />
                                <FieldError
                                    errors={[form.formState.errors.dueDate]}
                                />
                            </Field>
                        </div>

                        <Field
                            data-invalid={Boolean(
                                form.formState.errors.ownerEmail,
                            )}
                        >
                            <FieldLabel htmlFor="item-owner">Owner</FieldLabel>
                            <Select
                                value={selectedOwner}
                                onValueChange={(value) =>
                                    handlePresetOwner(value as string)
                                }
                            >
                                <SelectTrigger
                                    id="item-owner"
                                    className="w-full"
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {itemOwners.map((owner) => (
                                        <SelectItem
                                            key={owner.email}
                                            value={owner.email}
                                        >
                                            {owner.name}
                                        </SelectItem>
                                    ))}
                                    <SelectItem value={CUSTOM_OWNER}>
                                        Custom owner
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </Field>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field
                                data-invalid={Boolean(
                                    form.formState.errors.ownerName,
                                )}
                            >
                                <FieldLabel htmlFor="item-owner-name">
                                    Owner name
                                </FieldLabel>
                                <Input
                                    id="item-owner-name"
                                    placeholder="Jane Doe"
                                    aria-invalid={Boolean(
                                        form.formState.errors.ownerName,
                                    )}
                                    {...form.register('ownerName')}
                                />
                                <FieldError
                                    errors={[form.formState.errors.ownerName]}
                                />
                            </Field>

                            <Field
                                data-invalid={Boolean(
                                    form.formState.errors.ownerEmail,
                                )}
                            >
                                <FieldLabel htmlFor="item-owner-email">
                                    Owner email
                                </FieldLabel>
                                <Input
                                    id="item-owner-email"
                                    type="email"
                                    placeholder="jane@example.com"
                                    aria-invalid={Boolean(
                                        form.formState.errors.ownerEmail,
                                    )}
                                    {...form.register('ownerEmail')}
                                />
                                <FieldError
                                    errors={[form.formState.errors.ownerEmail]}
                                />
                            </Field>
                        </div>

                        <DialogFooter className="pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => onOpenChange(false)}
                                disabled={isSaving}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isSaving}>
                                {isSaving ? (
                                    <Loader2
                                        className="animate-spin"
                                        aria-hidden="true"
                                    />
                                ) : null}
                                {isSaving
                                    ? 'Saving…'
                                    : isEdit
                                      ? 'Save changes'
                                      : 'Create item'}
                            </Button>
                        </DialogFooter>
                    </FieldGroup>
                </form>
            </DialogContent>
        </Dialog>
    );
}
