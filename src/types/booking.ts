export interface CreateBooking {
  showtime_id: string;
  user_id: string;
  seats: string[];
  status: "booked";
}

export interface Booking {
  _id: string;
  showtime_id: string;
  user_id: string;
  seats: string[];
  status: "booked";
  booking_time: string;
}
