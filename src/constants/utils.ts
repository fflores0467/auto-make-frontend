import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import { AlertField, AlertRule, AlertSettings, Job, Message } from './types';

// Extend dayjs with customParseFormat for parsing specific date formats
dayjs.extend(customParseFormat);

// Helper function to get today's date in YYYY-MM-DD format
export const getLocalTodayDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0'); // Ensure two digits
    const day = String(today.getDate()).padStart(2, '0'); // Ensure two digits
    return `${year}-${month}-${day}`; // Return in YYYY-MM-DD format
};

// Function to check if a string is a valid date in one of the specified formats
function isDate(input: string): boolean {
    // List of date formats to check against
    const formats = [
        'YYYY-MM-DD',
        'DD/MM/YYYY',
        'MM/DD/YYYY',
        'MMMM D, YYYY',
        // Add more formats as needed
    ];

    // Check if the input matches any of the formats
    return formats.some(format => dayjs(input, format, true).isValid());
}

// Function to find error fields in an object
const findErrorFields = (obj: Record<string, any>) => {
    const timeUnits = [
        { unit: "minutes", regex: /^:\d{2}$/ },
        { unit: "hours", regex: /^(?:\d{2}:\d{2}:\d{2}|:\d{2})$/ },
        { unit: "days", regex: /^(?:\d{2}:\d{2}:\d{2}|\d{2}:\d{2})$/ }
    ];

    const errors: { key: string; errorMessage: string }[] = [];

    Object.entries(obj).forEach(([key, value]) => {
        // Validate specific_time format based on the time unit
        if (key === "specific_time") {
            const timeUnit = timeUnits.find(time => time.unit === obj.time_unit);
            if (timeUnit && !timeUnit.regex.test(value)) {
                errors.push({ key, errorMessage: `Invalid format for ${obj.time_unit}.` });
            }
            return; // Skip further checks for specific_time
        }

        // Validate dropdown values (must be non-negative)
        if (key === 'time_unit' || key === 'automation_id' || key === 'continuous') {
            if (value < 0) {
                errors.push({ key, errorMessage: "Choose one." });
            }
            return;
        }

        // Check for null, undefined, empty string, or NaN
        if (value === null || value === undefined || value === "" || Number.isNaN(value)) {
            errors.push({ key, errorMessage: "This is required." });
            return;
        }

        if (key === 'interval' && value < 1) {
            errors.push({ key, errorMessage: "Enter 1 or more." });
            return;
        }

        // Check for negative numbers
        const numericValue = typeof value === "string" ? Number(value) : value;
        if (typeof numericValue === "number" && numericValue < 0) {
            errors.push({ key, errorMessage: "The value cannot be negative." });
            return;
        }

        // Validate date strings and check if the date is in the past
        if (isDate(value)) {
            const dateValue = new Date(value);
            const today = new Date(getLocalTodayDate());

            today.setHours(0, 0, 0, 0); // Set time to the start of the day

            if (dateValue < today) {
                errors.push({ key, errorMessage: "The date cannot be in the past." });
            }
        }
    });

    // Check that end_date is not before start_date (outside the loop)
    if (isDate(obj.start_date) && isDate(obj.end_date)) {
        const startDate = new Date(obj.start_date);
        const endDate = new Date(obj.end_date);

        if (endDate < startDate) {
            errors.push({ key: 'end_date', errorMessage: "The end date cannot be before the start date." });
        }
    }

    return errors;
};

// The same errors by field name
export const getErrors = (obj: Record<string, any>): Record<string, string> =>
    Object.fromEntries(findErrorFields(obj).map(({ key, errorMessage }) => [key, errorMessage]));

export const hasErrors = (obj: Record<string, any>) => findErrorFields(obj).length > 0;

// Parse job argument as Job type expects Record<string, string>, but the actual type from the api is a string
export const parseJobArguments = (argumentsData: string | Record<string, any>): Record<string, any> => {
    let parsedArguments: Record<string, any> = {};

    try {
        parsedArguments = typeof argumentsData === 'string' ? JSON.parse(argumentsData) : argumentsData;
        if (typeof parsedArguments !== 'object' || parsedArguments === null) {
            parsedArguments = {}; // Ensure it's an object
        }
    } catch (error) {
        console.error('Failed to parse job arguments:', error);
        parsedArguments = {}; // Fallback to an empty object
    }

    return parsedArguments;
};

export const parseAutomationParameters = (parameters: string | undefined): Record<string, any> => {
    if (!parameters) {
        return {}; // Return empty object if parameters are undefined or null.
    }

    try {
        return JSON.parse(parameters); // Safely parse JSON parameters.
    } catch (err) {
        console.error("Failed to parse automation parameters:", err);
        return {}; // Return empty object on error.
    }
}

// Blank settings for a new schedule. Checkboxes start unticked
export const getDefaultArguments = (parameters: Record<string, string>): Record<string, string> =>
    Object.fromEntries(Object.entries(parameters).map(([key, type]) => [key, type === 'checkbox' ? 'no' : '']));

const LABELS: Record<string, string> = { checkin: 'Check-in', attendies: 'Guests' };

// Automation settings are named by the API, e.g. "annual pass rate"
export const formatLabel = (key: string) => LABELS[key] ?? key.charAt(0).toUpperCase() + key.slice(1);

export const formatDate = (value: string) => dayjs(value.slice(0, 10)).format('MMM D, YYYY');

export const formatValue = (value: unknown): string => {
    const text = String(value ?? '');
    if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return formatDate(text);
    return text === 'yes' ? 'Yes' : text === 'no' ? 'No' : text;
};

// A stay is saved as its first day and a number of nights, but people think of it as two dates.
// These turn one into the other. Either is empty if there's no stay yet
export const getCheckout = (checkin: string | undefined, nights: string | undefined): string =>
    checkin && Number(nights) >= 1 ? dayjs(checkin).add(Number(nights), 'day').format('YYYY-MM-DD') : '';

export const getNights = (checkin: string, checkout: string): string => {
    const nights = checkin && checkout ? dayjs(checkout).diff(dayjs(checkin), 'day') : 0;
    return nights >= 1 ? String(nights) : '';
};

export const formatNights = (nights: string) => `${nights} ${Number(nights) === 1 ? 'night' : 'nights'}`;

// An automation's settings as labels and values, for reading
export const describeArguments = (values: Record<string, string>): [label: string, value: string][] =>
    Object.entries(values).map(([key, value]) => {
        const checkout = key === 'nights' ? getCheckout(values.checkin, value) : '';
        return checkout ? ['Check-out', `${formatDate(checkout)} (${formatNights(value)})`] : [formatLabel(key), formatValue(value)];
    });

// Messages under "Today", "Yesterday" or their date, in the order they came
export const groupByDay = (messages: Message[]): [day: string, messages: Message[]][] => {
    const today = dayjs().startOf('day');
    const groups = new Map<string, Message[]>();
    messages.forEach((message) => {
        const time = dayjs(message.created_at);
        const day = time.isSame(today, 'day') ? 'Today'
            : time.isSame(today.subtract(1, 'day'), 'day') ? 'Yesterday'
                : time.format(time.isSame(today, 'year') ? 'dddd, MMM D' : 'MMM D, YYYY');
        groups.set(day, [...(groups.get(day) ?? []), message]);
    });
    return [...groups];
};

// Splits a message's text, which the worker writes as what it found, an empty line, then what happens next.
// Findings such as "Hard Rock Hotel: $289" become a name and a value
export const parseBody = ({ body, event }: Message): { found: [name: string, value: string | null][]; note: string } => {
    const [first, ...rest] = body.split('\n\n');
    const found = first.split('\n').map((line): [string, string | null] => {
        const at = event === 'failure' ? -1 : line.lastIndexOf(': ');
        return at < 1 ? [line, null] : [line.slice(0, at), line.slice(at + 2)];
    });
    return { found, note: rest.join('\n') };
};

// Running schedules first, then the newest
export const sortJobs = (jobs: Job[]) => [...jobs].sort((a, b) => b.active - a.active || b.id - a.id);

// e.g. "Every 30 minutes" or "Every day at 09:00"
export const describeFrequency = ({ interval, time_unit, specific_time }: Job) => {
    const often = interval === 1 ? `Every ${time_unit.replace(/s$/, '')}` : `Every ${interval} ${time_unit}`;
    return time_unit === 'days' && specific_time ? `${often} at ${specific_time}` : often;
};

export const describeEnd = (job: Job) =>
    job.continuous ? `Runs until ${formatDate(job.end_date)}` : `Stops after the first alert, or on ${formatDate(job.end_date)}`;

// What an automation reports. Null if it can't send alerts yet. limits is true when one box per field is enough
export const parseAlertFields = (criteria: string | null | undefined): { fields: AlertField[]; limits: boolean } | null => {
    try {
        const parsed = criteria ? JSON.parse(criteria) : null;
        if (!parsed) return null;
        if (parsed.fields) return { fields: parsed.fields, limits: parsed.form === 'limits' };
        // How the API listed hotels before alerts became general
        return { fields: parsed.field.options.map((name: string) => ({ name, type: 'number', unit: '$' })), limits: true };
    } catch (err) {
        console.error("Failed to parse alert fields:", err);
        return null;
    }
};

export const NO_ALERT: AlertSettings = { on: [], match: 'any', rules: [] };

export const parseAlert = (criteria: string | null | undefined): AlertSettings => {
    const parsed = criteria ? JSON.parse(criteria) : null;
    if (!parsed) return NO_ALERT;
    if (Array.isArray(parsed.on)) return parsed;
    // Alerts used to be price limits, e.g. {"Hard Rock Hotel": 300}
    const rules = Object.entries(parsed).map(([field, value]): AlertRule => ({ field, op: '<=', value: Number(value) }));
    return { on: ['match'], match: 'any', rules };
};
