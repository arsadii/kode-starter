import { router, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

declare global {
    interface Window {
        google?: {
            accounts: {
                id: {
                    initialize: (options: {
                        client_id: string;
                        callback: (response: { credential?: string }) => void;
                    }) => void;
                    prompt: () => void;
                };
            };
        };
    }
}

const SCRIPT_ID = 'google-identity-services';

function loadGoogleScript(): Promise<void> {
    return new Promise((resolve, reject) => {
        if (window.google?.accounts?.id) {
            resolve();
            return;
        }

        const existing = document.getElementById(
            SCRIPT_ID,
        ) as HTMLScriptElement | null;

        if (existing) {
            existing.addEventListener('load', () => resolve(), { once: true });
            existing.addEventListener(
                'error',
                () => reject(new Error('script')),
                { once: true },
            );
            return;
        }

        const script = document.createElement('script');
        script.id = SCRIPT_ID;
        script.src = 'https://accounts.google.com/gsi/client';
        script.async = true;
        script.defer = true;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error('script'));
        document.head.appendChild(script);
    });
}

export default function GoogleSignInButton() {
    const { props } = usePage();
    const clientId = (props.googleClientId as string | null | undefined) ?? '';
    const [ready, setReady] = useState(false);
    const [processing, setProcessing] = useState(false);
    const initialized = useRef(false);

    useEffect(() => {
        if (!clientId) {
            return;
        }

        let cancelled = false;

        loadGoogleScript()
            .then(() => {
                if (
                    cancelled ||
                    !window.google?.accounts?.id ||
                    initialized.current
                ) {
                    return;
                }

                window.google.accounts.id.initialize({
                    client_id: clientId,
                    callback: (response) => {
                        if (!response.credential) {
                            setProcessing(false);
                            return;
                        }

                        router.post(
                            '/auth/google',
                            { credential: response.credential },
                            {
                                onFinish: () => setProcessing(false),
                            },
                        );
                    },
                });
                initialized.current = true;
                setReady(true);
            })
            .catch(() => {
                setReady(false);
            });

        return () => {
            cancelled = true;
        };
    }, [clientId]);

    if (!clientId) {
        return null;
    }

    const handleClick = () => {
        if (!window.google?.accounts?.id) {
            return;
        }

        setProcessing(true);
        window.google.accounts.id.prompt();
    };

    return (
        <div className="flex flex-col gap-4">
            <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={handleClick}
                disabled={!ready || processing}
                aria-label="Continue with Google"
                data-test="google-sign-in-button"
            >
                {processing ? (
                    <Spinner />
                ) : (
                    <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        className="size-4"
                    >
                        <path
                            fill="currentColor"
                            d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053h-11.043Z"
                        />
                    </svg>
                )}
                Continue with Google
            </Button>
            <InputError
                message={(props.errors as Record<string, string>)?.credential}
            />
            <div className="relative flex items-center gap-3">
                <span className="h-px flex-1 bg-border" />
                <span className="text-xs text-muted-foreground">
                    or continue with email
                </span>
                <span className="h-px flex-1 bg-border" />
            </div>
        </div>
    );
}
