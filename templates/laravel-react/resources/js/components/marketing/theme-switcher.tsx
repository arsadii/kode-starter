import { Check, Monitor, Moon, Sun } from 'lucide-react';
import { useMounted } from '@/hooks/use-mounted';
import { useAppearance } from '@/hooks/use-appearance';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const options = [
    { value: 'light', label: 'Light', icon: Sun },
    { value: 'dark', label: 'Dark', icon: Moon },
    { value: 'system', label: 'System', icon: Monitor },
] as const;

export function ThemeSwitcher() {
    const { appearance, updateAppearance } = useAppearance();
    const mounted = useMounted();

    const ActiveIcon = !mounted
        ? Sun
        : appearance === 'dark'
          ? Moon
          : appearance === 'light'
            ? Sun
            : Monitor;

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                render={
                    <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Change theme"
                    >
                        <ActiveIcon className="size-4" />
                    </Button>
                }
            />
            <DropdownMenuContent align="end" className="w-auto min-w-36">
                {options.map((option) => (
                    <DropdownMenuItem
                        key={option.value}
                        onClick={() => updateAppearance(option.value)}
                        className="justify-between"
                    >
                        <span className="flex items-center gap-2">
                            <option.icon className="size-4" />
                            {option.label}
                        </span>
                        {mounted && appearance === option.value ? (
                            <Check className="size-4" />
                        ) : null}
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
