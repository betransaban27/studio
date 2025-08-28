import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function toTitleCase(str: string): string {
  return str.replace(
    /\b\w+/g,
    (txt) => txt.charAt(0).toUpperCase() + txt.slice(1).toLowerCase()
  );
}

export function toSentenceCase(str: string): string {
    const lines = str.split('\n');
    return lines.map(line => {
        if (line.trim() === '') return line;
        // Capitalize the first letter of the line
        return line.charAt(0).toUpperCase() + line.slice(1).toLowerCase();
    }).join('\n');
}
