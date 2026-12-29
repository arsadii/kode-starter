import { Head, Link } from '@inertiajs/react';
import { ArrowRight, Check } from 'lucide-react';
import * as React from 'react';
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';

const plans = [
    {
        name: 'Starter',
        description: 'For side projects and early experiments.',
        monthly: 0,
        annual: 0,
        features: [
            'Up to 3 projects',
            'Community support',
            'Basic analytics',
            '1 team member',
            'Mock data included',
        ],
        cta: 'Start for free',
        highlighted: false,
    },
    {
        name: 'Pro',
        description: 'For growing teams shipping to real customers.',
        monthly: 29,
        annual: 24,
        features: [
            'Unlimited projects',
            'Priority support',
            'Advanced analytics',
            'Up to 10 team members',
            'Custom domains',
            'Audit logs',
        ],
        cta: 'Start free trial',
        highlighted: true,
    },
    {
        name: 'Scale',
        description: 'For organizations with advanced requirements.',
        monthly: 79,
        annual: 63,
        features: [
            'Everything in Pro',
            'Dedicated support',
            'SAML SSO',
            'Unlimited team members',
            'Custom contracts',
            '99.9% uptime SLA',
        ],
        cta: 'Contact sales',
        highlighted: false,
    },
];

const faqs = [
    {
        question: 'Can I change plans later?',
        answer: 'Yes. You can upgrade, downgrade, or cancel at any time. Changes take effect at the start of your next billing cycle.',
    },
    {
        question: 'Is there a free trial?',
        answer: 'Every paid plan starts with a 14-day free trial. No credit card is required until you decide to continue.',
    },
    {
        question: 'What happens to my data if I cancel?',
        answer: 'Your data stays available for 30 days after cancellation so you can export it. After that, it is permanently deleted.',
    },
    {
        question: 'Do you offer discounts for nonprofits?',
        answer: 'Yes. Nonprofits, open-source maintainers, and early-stage startups can apply for a discount through our team.',
    },
    {
        question: 'How does annual billing work?',
        answer: 'Annual plans are billed once per year and save roughly 20% compared with monthly billing. The price shown is the effective monthly rate.',
    },
];

export default function Pricing() {
    const [annual, setAnnual] = React.useState(false);

    return (
        <>
            <Head title="Pricing" />
            <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
                <div className="mx-auto mb-12 max-w-2xl text-center">
                    <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
                        Pricing that grows with you
                    </h1>
                    <p className="mt-4 text-lg text-pretty text-muted-foreground">
                        Start free, upgrade when you need more. Every plan
                        includes the full component library and dashboard
                        foundation.
                    </p>
                    <div className="mt-8 flex items-center justify-center gap-3">
                        <span
                            className={cn(
                                'text-sm',
                                !annual
                                    ? 'font-medium text-foreground'
                                    : 'text-muted-foreground',
                            )}
                        >
                            Monthly
                        </span>
                        <Switch
                            checked={annual}
                            onCheckedChange={setAnnual}
                            aria-label="Toggle annual billing"
                        />
                        <span
                            className={cn(
                                'text-sm',
                                annual
                                    ? 'font-medium text-foreground'
                                    : 'text-muted-foreground',
                            )}
                        >
                            Annual
                        </span>
                        <Badge variant="secondary">Save 20%</Badge>
                    </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    {plans.map((plan) => {
                        const price = annual ? plan.annual : plan.monthly;
                        return (
                            <Card
                                key={plan.name}
                                className={cn(
                                    'relative flex flex-col',
                                    plan.highlighted &&
                                        'border-primary shadow-md',
                                )}
                            >
                                {plan.highlighted ? (
                                    <Badge className="absolute -top-3 left-6">
                                        Most popular
                                    </Badge>
                                ) : null}
                                <CardHeader>
                                    <CardTitle className="text-lg">
                                        {plan.name}
                                    </CardTitle>
                                    <CardDescription>
                                        {plan.description}
                                    </CardDescription>
                                    <div className="mt-4 flex items-baseline gap-1">
                                        <span className="text-4xl font-semibold tracking-tight">
                                            ${price}
                                        </span>
                                        <span className="text-sm text-muted-foreground">
                                            /month
                                        </span>
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        {plan.monthly === 0
                                            ? 'Free forever'
                                            : annual
                                              ? `Billed $${price * 12} yearly`
                                              : 'Billed monthly'}
                                    </p>
                                </CardHeader>
                                <CardContent className="flex flex-1 flex-col gap-6">
                                    <Button
                                        variant={
                                            plan.highlighted
                                                ? 'default'
                                                : 'outline'
                                        }
                                        className="w-full"
                                        render={<Link href="/register" />}
                                    >
                                        {plan.cta}
                                        <ArrowRight data-icon="inline-end" />
                                    </Button>
                                    <ul className="flex flex-col gap-3">
                                        {plan.features.map((feature) => (
                                            <li
                                                key={feature}
                                                className="flex items-start gap-2 text-sm"
                                            >
                                                <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                                                <span>{feature}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>

                <div className="mx-auto mt-24 max-w-3xl">
                    <h2 className="mb-6 text-center text-2xl font-semibold tracking-tight">
                        Frequently asked questions
                    </h2>
                    <Accordion>
                        {faqs.map((faq) => (
                            <AccordionItem
                                key={faq.question}
                                value={faq.question}
                            >
                                <AccordionTrigger>
                                    {faq.question}
                                </AccordionTrigger>
                                <AccordionContent>
                                    {faq.answer}
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                </div>
            </div>
        </>
    );
}
