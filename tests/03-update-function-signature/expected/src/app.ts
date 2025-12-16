import { formatDate, formatDateWithTime } from "./formatter";

// Display upcoming events
const eventDate1 = formatDate(new Date("2024-01-15"));
const eventDate2 = formatDate(new Date("2024-06-20"));
const eventDate3 = formatDate(new Date("2024-12-25"));

// Meeting timestamps
const meetingTime1 = formatDateWithTime(new Date("2024-03-10T14:30:00"));
const meetingTime2 = formatDateWithTime(new Date("2024-07-04T09:00:00"));

export function getEventSummary(): string {
  return `Events: ${eventDate1}, ${eventDate2}, ${eventDate3}`;
}

export function getMeetingSummary(): string {
  return `Meetings: ${meetingTime1}, ${meetingTime2}`;
}

// Additional formatting call
const deadlineDate = formatDate(new Date("2024-09-30"));
console.log(`Deadline: ${deadlineDate}`);
