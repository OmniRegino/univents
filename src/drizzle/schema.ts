import { DAYS_OF_WEEK_IN_ORDER } from "@/data/constants";
import { relations, sql } from "drizzle-orm";
import {
  boolean,
  customType,
  primaryKey,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
  date,
} from "drizzle-orm/pg-core";
import type { AdapterAccount } from "@auth/core/adapters";

const timerange = customType<{ data: string; driverData: string }>({
  dataType() {
    return "timerange";
  },
});

export const scheduleDayOfWeekEnum = pgEnum("day", DAYS_OF_WEEK_IN_ORDER);
const createdAt = timestamp("created_at").notNull().defaultNow();
const updatedAt = timestamp("updated_at")
  .notNull()
  .defaultNow()
  .$onUpdate(() => new Date());

//next-auth
export const users = pgTable("user", {
  id: text("id").notNull().primaryKey(),
  name: text("name"),
  email: text("email").notNull(),
  emailVerified: timestamp("emailVerified", { mode: "date" }),
  image: text("image"),
});

export const user_avail = pgTable("user_availability", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  dayOfWeek: scheduleDayOfWeekEnum("day_of_week").notNull(),
  availRange: timerange("avail_range").notNull(),
});

export const events = pgTable("events", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  description: text("description"),
  eventRange: timerange("event_range").notNull(),
  eventDate: date("event_date").notNull(),
  createdBy: text("created_by").notNull(),
  creatorId: uuid("creator_id").notNull(),
  googleCalLink: text("google_cal_link").notNull(),
  googleCalId: text("google_cal_id").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt,
  updatedAt,
});

export const events_users = pgTable(
  "events_users",
  {
    eventId: uuid("event_id")
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.eventId, table.userId] }),
  }),
);

//Relations
export const userRelations = relations(users, ({ many }) => ({
  events: many(events_users),
  available: many(user_avail),
}));

export const eventsRelations = relations(events, ({ many }) => ({
  users: many(events_users),
}));

export const user_availRelations = relations(user_avail, ({ one }) => ({
  users: one(users, {
    fields: [user_avail.userId],
    references: [users.id],
  }),
}));

export const events_usersRelations = relations(events_users, ({ one }) => ({
  event: one(events, {
    fields: [events_users.eventId],
    references: [events.id],
  }),
  user: one(users, {
    fields: [events_users.userId],
    references: [users.id],
  }),
}));

//auth
export const accounts = pgTable(
  "account",
  {
    userId: text("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").$type<AdapterAccount["type"]>().notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("providerAccountId").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (account) => ({
    compoundKey: primaryKey(account.provider, account.providerAccountId),
  }),
);

export const sessions = pgTable("session", {
  sessionToken: text("sessionToken").notNull().primaryKey(),
  userId: text("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", { mode: "date" }).notNull(),
});

export const verificationTokens = pgTable(
  "verificationToken",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: timestamp("expires", { mode: "date" }).notNull(),
  },
  (vt) => ({
    compoundKey: primaryKey(vt.identifier, vt.token),
  }),
);
