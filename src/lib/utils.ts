import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function toTitleCase(str: string): string {
    if (!str) return '';
    return str.replace(
        /\b\w+/g,
        (txt) => txt.charAt(0).toUpperCase() + txt.substring(1).toLowerCase()
    );
}

export function toSentenceCase(str: string): string {
    if (!str) return '';
    const lines = str.split('\n');
    return lines.map(line => {
        const trimmedLine = line.trim();
        if (trimmedLine === '') return line;
        // Check if the line is a label
        if (/^(Verse|Chorus|Bridge|Intro|Outro|Ending)/i.test(trimmedLine)) {
            return toTitleCase(trimmedLine);
        }
        // Capitalize the first letter of the line, keeping the rest as is
        return trimmedLine.charAt(0).toUpperCase() + trimmedLine.slice(1).toLowerCase();
    }).join('\n');
}
