import "use-server";
import { google } from "googleapis";

import { getValidGoogleAccessToken } from "./getGoogleToken";
import { splitRange } from "@/lib/utils";

//Deprecated HAHA
export async function bookEvent(userId: string, userEmail: string, event: any) {
  const accessToken = await getValidGoogleAccessToken(userId);
  if (accessToken === null || accessToken === undefined) {
    throw new Error("Missing access token");
  }

  // OAuth client
  const oAuthClient = new google.auth.OAuth2();
  oAuthClient.setCredentials({
    access_token: accessToken,
  });

  const { startTime, endTime } = splitRange(event.eventRange);
  await google.calendar("v3").events.import({
    calendarId: "primary",
    auth: oAuthClient,
    requestBody: {
      summary: event.title,
      description: event.description ?? "",
      start: {
        dateTime: `${event.eventDate}T${startTime}+08:00`,
      },
      end: {
        dateTime: `${event.eventDate}T${endTime}+08:00`,
      },
      iCalUID: `${event.googleCalId}@google.com`,
    },
  });
}

type DetailsProps = {
  title: string;
  eventDate: string;
  description?: string;
  startTime: string;
  endTime: string;
};

export async function createCalendarEvent(
  userId: string,
  email: string,
  details: DetailsProps,
) {
  const accessToken = await getValidGoogleAccessToken(userId);
  if (accessToken === null || accessToken === undefined) {
    throw new Error("Missing access token");
  }

  // Create OAuth client using NextAuth token
  const oAuthClient = new google.auth.OAuth2();
  oAuthClient.setCredentials({
    access_token: accessToken,
  });

  const {
    data: { id, htmlLink },
  } = await google.calendar("v3").events.insert({
    calendarId: "primary",
    auth: oAuthClient,
    sendUpdates: "all",
    requestBody: {
      summary: details.title,
      description: details.description ?? "",
      start: {
        dateTime: `${details.eventDate}T${details.startTime}:00+08:00`,
      },
      end: {
        dateTime: `${details.eventDate}T${details.endTime}:00+08:00`,
      },

      attendees: [{ email }],
    },
  });
  return { id, htmlLink };
}

type UpdateDateProps = {
  title?: string;
  eventDate?: string;
  description?: string;
  startTime?: string;
  endTime?: string;
};
export async function updateCalendarEvent(
  userId: string,
  eventId: string,
  dirty: UpdateDateProps,
) {
  const accessToken = await getValidGoogleAccessToken(userId);
  if (!accessToken) throw new Error("Missing access token");

  const oAuthClient = new google.auth.OAuth2();
  oAuthClient.setCredentials({
    access_token: accessToken,
  });

  const requestBody = {
    ...(dirty.title && { summary: dirty.title }),
    ...(dirty.description && { description: dirty.description }),

    start: {
      dateTime: `${dirty.eventDate}T${dirty.startTime}:00+08:00`,
    },
    end: {
      dateTime: `${dirty.eventDate}T${dirty.endTime}:00+08:00`,
    },
  };

  await google.calendar("v3").events.patch({
    calendarId: "primary",
    eventId: eventId,
    auth: oAuthClient,
    requestBody,
  });
}

export async function deleteCalendarEvent(userId: string, eventId: string) {
  const accessToken = await getValidGoogleAccessToken(userId);
  if (!accessToken) throw new Error("Missing access token");

  const oAuthClient = new google.auth.OAuth2();
  oAuthClient.setCredentials({
    access_token: accessToken,
  });

  const res = google.calendar("v3").events.delete({
    calendarId: "primary",
    eventId: eventId, //
    auth: oAuthClient,
    sendUpdates: "all", // notify users during deletion!
  });
  return res;
}
