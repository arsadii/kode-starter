import * as React from 'react';
import { toast } from 'sonner';
import { Trash2 } from 'lucide-react';

import { useItems } from '@/providers/items-provider';
import type { Item } from '@/lib/mock/items';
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
} from '@/components/ui/alert-dialog';

type ItemDeleteDialogProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    item: Item | null;
    onDeleted?: () => void;
};

export function ItemDeleteDialog({
    open,
    onOpenChange,
    item,
    onDeleted,
}: ItemDeleteDialogProps) {
    const { deleteItem } = useItems();

    function handleDelete() {
        if (!item) return;
        deleteItem(item.id);
        toast.success('Item deleted', { description: item.name });
        onOpenChange(false);
        onDeleted?.();
    }

    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogMedia>
                        <Trash2 />
                    </AlertDialogMedia>
                    <AlertDialogTitle>Delete this item?</AlertDialogTitle>
                    <AlertDialogDescription>
                        {item ? `“${item.name}” ` : 'This item '}
                        will be removed from this session. This cannot be
                        undone.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete}>
                        Delete
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
