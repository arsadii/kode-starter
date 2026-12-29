import { Head } from '@inertiajs/react';
import { ItemDetail } from '@/components/dashboard/items/item-detail';

export default function ItemDetailPage({ id }: { id: string }) {
    return (
        <>
            <Head title="Item" />
            <ItemDetail id={id} />
        </>
    );
}
