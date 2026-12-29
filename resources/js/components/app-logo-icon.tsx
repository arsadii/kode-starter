import { Layers } from 'lucide-react';
import type { ComponentProps } from 'react';

export default function AppLogoIcon(props: ComponentProps<typeof Layers>) {
    return <Layers {...props} />;
}
