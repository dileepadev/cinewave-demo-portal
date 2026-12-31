import type { components } from "./schema";

type Schemas = components["schemas"];

export type User = Schemas["User"];
export type TokenPair = Schemas["TokenPair"];
export type Movie = Schemas["Movie"];
export type Hall = Schemas["Hall"];
export type Showtime = Schemas["Showtime"];
export type SeatMap = Schemas["SeatMap"];
export type Seat = Schemas["Seat"];
export type Booking = Schemas["Booking"];
export type AdminBooking = Schemas["AdminBooking"];
export type Checkout = Schemas["Checkout"];
export type Summary = Schemas["Summary"];
export type Money = Schemas["Money"];

export interface Page<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
}

/** What a form's action returns. */
export interface FormState {
  error?: string;
  fields?: Record<string, string>;
  done?: string;
}

/** Something CineAgent wants to do, waiting for the user's yes. */
export interface ApprovalCard {
  tool_call_id: string;
  title: string;
  lines: string[];
}
