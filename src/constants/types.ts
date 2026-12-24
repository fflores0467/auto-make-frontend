// Structure for Automation items, this is what came from the DB for displaying in the automation set up page
export type Automation = {
    id: number;
    name: string;
    parameters: string;
    criteria: string | null;
};

// Structure for Job items, this is what is going to the DB
export type Job = {
    id: number
    name: string;
    start_date: string;
    end_date: string;
    interval: number;
    time_unit: string;
    specific_time: string;
    automation_id: number;
    continuous: number;
    active: number
    arguments: Record<string, string>
}

// The signed-in person. pushover is null until they save a user key, and device is null for all devices
export type User = {
    id: number;
    username: string;
    email: string | null;
    is_admin: boolean;
    pushover: { ending: string } | null;
    device: string | null;
};

// A row on the admin's Users page
export type Person = {
    id: number;
    username: string;
    email: string | null;
    is_admin: number;
    signed_in: number;
    schedules: number;
};

// Something an automation reports, which alerts can check
export type AlertField = {
    name: string;
    type: 'number' | 'text' | 'boolean';
    unit?: string;
};

export type AlertRule = {
    field: string;
    op: '<=' | '>=' | '=' | '!=' | 'contains';
    value: number | string | boolean;
};

export type AlertEvent = 'match' | 'success' | 'failure';

// Something the person was told, in their history
export type Message = {
    id: number;
    event: AlertEvent;
    title: string;
    body: string;
    url: string | null;
    url_title: string | null;
    created_at: number;
    read_at: number | null;
};

export type AlertSettings = {
    on: AlertEvent[]; // Empty when the alert is off
    match: 'any' | 'all';
    rules: AlertRule[];
};

type TimeUnit = {
    unit: string,
    defaultTime: string // For specific_time, which means something different for each unit
    timeLabel?: string
    timeHelp?: string
}

// Time unit options
export const time_units: TimeUnit[] = [
    { unit: "minutes", defaultTime: ":00" },
    { unit: "hours", defaultTime: ":00", timeLabel: "At minute", timeHelp: "For example :15 for quarter past" },
    { unit: "days", defaultTime: "09:00", timeLabel: "At time", timeHelp: "Eastern time" }
];
