import { Link, usePage } from '@inertiajs/react';
import { Menu } from 'lucide-react';
import { Logo } from '@/components/marketing/logo';
import { ThemeSwitcher } from '@/components/marketing/theme-switcher';
import { Button } from '@/components/ui/button';
import {
    Sheet,
    SheetContent,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { dashboard, login, register } from '@/routes';

const navigation = [
    { href: '/', label: 'Home' },
    { href: '/pricing', label: 'Pricing' },
    { href: '/design-system', label: 'Design System' },
];

export function SiteHeader() {
    const { url, props } = usePage();
    const pathname = url.split('?')[0];
    const isSignedIn = Boolean(props.auth?.user);

    return (
        <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
            <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
                <div className="flex items-center gap-8">
                    <Logo />
                    <nav
                        className="hidden items-center gap-6 md:flex"
                        aria-label="Main"
                    >
                        {navigation.map((item) => {
                            const active =
                                item.href === '/'
                                    ? pathname === '/'
                                    : pathname.startsWith(item.href);
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={cn(
                                        'text-sm transition-colors hover:text-foreground',
                                        active
                                            ? 'font-medium text-foreground'
                                            : 'text-muted-foreground',
                                    )}
                                >
                                    {item.label}
                                </Link>
                            );
                        })}
                    </nav>
                </div>

                <div className="flex items-center gap-2">
                    <ThemeSwitcher />
                    {isSignedIn ? (
                        <div className="hidden items-center gap-2 sm:flex">
                            <Button
                                variant="ghost"
                                render={<Link href={dashboard()} />}
                            >
                                Dashboard
                            </Button>
                        </div>
                    ) : (
                        <div className="hidden items-center gap-2 sm:flex">
                            <Button
                                variant="ghost"
                                render={<Link href={login()} />}
                            >
                                Log in
                            </Button>
                            <Button render={<Link href={register()} />}>
                                Get started
                            </Button>
                        </div>
                    )}

                    <Sheet>
                        <SheetTrigger
                            render={
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="sm:hidden"
                                    aria-label="Open menu"
                                >
                                    <Menu className="size-4" />
                                </Button>
                            }
                        />
                        <SheetContent side="right" className="w-72 p-6">
                            <SheetTitle className="sr-only">Menu</SheetTitle>
                            <div className="flex flex-col gap-6">
                                <Logo />
                                <nav
                                    className="flex flex-col gap-4"
                                    aria-label="Mobile"
                                >
                                    {navigation.map((item) => (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            className="text-sm font-medium text-muted-foreground hover:text-foreground"
                                        >
                                            {item.label}
                                        </Link>
                                    ))}
                                </nav>
                                {isSignedIn ? (
                                    <div className="flex flex-col gap-2">
                                        <Button
                                            variant="outline"
                                            render={<Link href={dashboard()} />}
                                        >
                                            Dashboard
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="flex flex-col gap-2">
                                        <Button
                                            variant="outline"
                                            render={<Link href={login()} />}
                                        >
                                            Log in
                                        </Button>
                                        <Button
                                            render={<Link href={register()} />}
                                        >
                                            Get started
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>
            </div>
        </header>
    );
}
