import { Moon, Sun } from 'lucide-react';
import { useMounted } from '@/hooks/use-mounted';
import { useAppearance } from '@/hooks/use-appearance';
import { Button } from '@/components/ui/button';

export function ThemeToggle() {
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const mounted = useMounted();

    const isDark = mounted && resolvedAppearance === 'dark';

    return (
        <Button
            variant="ghost"
            size="icon"
            aria-label="Toggle theme"
            onClick={() => updateAppearance(isDark ? 'light' : 'dark')}
        >
            {mounted ? (
                isDark ? (
                    <Sun className="size-4" />
                ) : (
                    <Moon className="size-4" />
                )
            ) : (
                <Sun className="size-4 opacity-0" />
            )}
        </Button>
    );
}
