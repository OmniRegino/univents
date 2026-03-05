import "use-server";
import { google } from "googleapis";

import { getValidGoogleAccessToken } from "./getGoogleToken";

export async function bookEvent(
  googleCalId: string,
  creatorId: string,
  usersEmail: Object[],
  email?: string,
) {
  const accessToken = await getValidGoogleAccessToken(creatorId);
  if (accessToken === null || accessToken === undefined) {
    throw new Error("Missing access token");
  }

  // OAuth client
  const oAuthClient = new google.auth.OAuth2();
  oAuthClient.setCredentials({
    access_token: accessToken,
  });

  //no email provided means cancel - remove google calendar from the user

  const attendees = email ? [...usersEmail, { email: email }] : usersEmail;
  await google.calendar("v3").events.patch({
    calendarId: "primary", // or a shared calendar ID
    eventId: googleCalId,
    auth: oAuthClient,
    requestBody: {
      attendees: attendees,
    },
    sendUpdates: "all",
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
    data: { id },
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
  return id;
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

export async function deleteCalendarEvent(userId: string, googleCalId: string) {
  const accessToken = await getValidGoogleAccessToken(userId);
  if (!accessToken) throw new Error("Missing access token");

  const oAuthClient = new google.auth.OAuth2();
  oAuthClient.setCredentials({
    access_token: accessToken,
  });

  const res = google.calendar("v3").events.delete({
    calendarId: "primary",
    eventId: googleCalId, //
    auth: oAuthClient,
    sendUpdates: "all", // notify users during deletion!
  });
  return res;
}
