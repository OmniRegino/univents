"use client";

import toast from "react-hot-toast";
import { cancelEvent, reserveEvent } from "@/server/actions/reserve";
import { useRouter } from "next/navigation";

type ReserveButonProps = {
  userEmail: string;
  eventId: string;
  googleCalId: string;
  creatorId: string;
  usersEmail: { email: string }[];
};

export default function ReserveButton({
  userEmail,
  eventId,
  googleCalId,
  creatorId,
  usersEmail,
}: ReserveButonProps) {
  const exists = usersEmail.some((user) => user.email === userEmail);
  const router = useRouter();

  const handleClick = async () => {
    const isReserve = !exists;
    const action = isReserve ? reserveEvent : cancelEvent;
    const toastId = toast.loading(
      isReserve ? "Booking event..." : "Canceling reservation...",
    );
    try {
      await action(eventId, googleCalId, creatorId, usersEmail);

      toast.success(
        isReserve
          ? "Event reserved successfully!"
          : "Reservation canceled successfully!",
        { id: toastId, duration: 4000 },
      );
    } catch (err: any) {
      console.error(err);
      toast.error(err?.message || "Something went wrong", { id: toastId });
    }
    router.push("/reservations");
  };

  return (
    <button
      onClick={handleClick}
      className={`${!exists ? "bg-blue-950" : "bg-red-800"} text-white px-4 py-2 rounded`}
    >
      {!exists ? "Reserve" : "Cancel"}
    </button>
  );
}
