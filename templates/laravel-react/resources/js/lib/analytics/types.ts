export type AnalyticsUser = {
    id: string;
    email?: string | null;
    name?: string | null;
};

export type AnalyticsEventProperties = Record<string, unknown>;

export interface AnalyticsProvider {
    readonly enabled: boolean;
    init(): void;
    pageview(url: string): void;
    identify(user: AnalyticsUser): void;
    reset(): void;
    capture(event: string, properties?: AnalyticsEventProperties): void;
}
