export const catalogSections = [
    {
        id: 'foundations',
        number: '01',
        label: 'Foundations',
        description:
            'The visual language: color, type, radius, elevation, and iconography.',
    },
    {
        id: 'actions',
        number: '02',
        label: 'Actions',
        description:
            'Buttons, button groups, badges, and toggles for clear next steps.',
    },
    {
        id: 'forms',
        number: '03',
        label: 'Forms',
        description:
            'Inputs, fields, selection controls, date pickers, and validation states.',
    },
    {
        id: 'data-display',
        number: '04',
        label: 'Data display',
        description:
            'Tables, cards, avatars, and charts for turning data into decisions.',
    },
    {
        id: 'feedback',
        number: '05',
        label: 'Feedback',
        description:
            'Alerts, empty states, progress, loading placeholders, and toasts.',
    },
    {
        id: 'layout',
        number: '06',
        label: 'Layout',
        description:
            'Responsive grids, scroll containers, and the application shell.',
    },
    {
        id: 'navigation',
        number: '07',
        label: 'Navigation',
        description: 'Tabs, breadcrumbs, pagination, disclosures, and menus.',
    },
    {
        id: 'overlays',
        number: '08',
        label: 'Overlays',
        description:
            'Dialogs, sheets, drawers, popovers, and the command palette.',
    },
] as const;

export type CatalogSection = (typeof catalogSections)[number];
export type CatalogSectionId = CatalogSection['id'];
