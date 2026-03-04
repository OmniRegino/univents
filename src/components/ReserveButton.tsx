"use client";

import toast from "react-hot-toast";
import { reserveEvent } from "@/server/actions/reserve";
import Link from "next/link";

type ReserveButonProps = {
  eventId: string;
  googleCalId: string;
  creatorId: string;
  usersEmail: Object[];
};

export default function ReserveButton({
  eventId,
  googleCalId,
  creatorId,
  usersEmail,
}: ReserveButonProps) {
  const handleClick = () => {
    const promise = reserveEvent(eventId, googleCalId, creatorId, usersEmail);

    toast.promise(promise, {
      loading: "Booking event...",
      success: "Event reserved successfully!",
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
