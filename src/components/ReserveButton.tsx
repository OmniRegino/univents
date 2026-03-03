"use client";

import toast from "react-hot-toast";
import { reserveEvent } from "@/server/actions/reserve";
import Link from "next/link";

type ReserveButonProps = {
  eventId: string;
  calLink: string;
};

export default function ReserveButton({ eventId, calLink }: ReserveButonProps) {
  const handleClick = () => {
    const promise = reserveEvent(eventId);

    toast.promise(promise, {
      loading: "Booking event...",
      success: () => (
        <span className="flex items-center gap-3">
          Event reserved successfully 🎉
          <Link href={calLink} className="text-blue-600 underline">
            View
          </Link>
        </span>
      ),

      error: (err) => err.message || "Something went wrong",
    });
  };

  return (
    <button
      onClick={handleClick}
      className="bg-blue-500 text-white px-4 py-2 rounded"
    >
      Reserve
    </button>
  );
}
