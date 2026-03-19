/**
 * Utility for expanding voice shortcuts.
 * Elite implementation using regex for instant replacement.
 */

export interface Shortcut {
    trigger: string;
    expansion: string;
}

export const DEFAULT_SHORTCUTS: Shortcut[] = [
    { trigger: 'Signature', expansion: 'Best regards,\nJohn Doe\nFounder @ YourCompany' },
    { trigger: 'Calendar', expansion: 'You can book a 30-minute call with me here: calendly.com/yourname' },
    { trigger: '@sig', expansion: 'Best regards,\nYour Name' },
    { trigger: '@todo', expansion: 'TODO:' },
    { trigger: '@meeting', expansion: 'Meeting Notes:' },
];

export const expandShortcuts = (text: string, shortcuts: Shortcut[] = DEFAULT_SHORTCUTS): string => {
    let expandedText = text;

    shortcuts.forEach(({ trigger, expansion }) => {
        // Escape special characters in trigger for regex
        const escapedTrigger = trigger.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(escapedTrigger, 'gi');
        expandedText = expandedText.replace(regex, expansion);
    });

    return expandedText;
};
