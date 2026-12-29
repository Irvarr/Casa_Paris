import type { Locale } from "../config";

import { auth } from "./auth";
import { budget } from "./budget";
import { checklist } from "./checklist";
import { common } from "./common";
import { court } from "./court";
import { email } from "./email";
import { errors } from "./errors";
import { event } from "./event";
import { guests } from "./guests";
import { guides } from "./guides";
import { home } from "./home";
import { nav } from "./nav";
import { party } from "./party";
import { quiz } from "./quiz";
import { registry } from "./registry";
import { rsvp } from "./rsvp";
import { seating } from "./seating";
import { shop } from "./shop";
import { site } from "./site";
import { sponsor } from "./sponsor";
import { tools } from "./tools";
import { vendors } from "./vendors";

const namespaces = {
  auth,
  budget,
  checklist,
  common,
  court,
  email,
  errors,
  event,
  guests,
  guides,
  home,
  nav,
  party,
  quiz,
  registry,
  rsvp,
  seating,
  shop,
  site,
  sponsor,
  tools,
  vendors,
};

type Namespaces = typeof namespaces;
export type Messages = { [K in keyof Namespaces]: Namespaces[K][Locale] };

function pick(locale: Locale): Messages {
  return Object.fromEntries(
    Object.entries(namespaces).map(([name, both]) => [name, both[locale]]),
  ) as Messages;
}

const byLocale: Record<Locale, Messages> = { en: pick("en"), es: pick("es") };

export function getMessages(locale: Locale): Messages {
  return byLocale[locale];
}
