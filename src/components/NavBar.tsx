import { CalendarRange } from "lucide-react";
import { NavLink } from "./NavLink";
import Signout from "./Signout";

const Navbar = () => {
  return (
    <header className="flex py-2 border-b bg-card">
      <nav className="font-medium flex items-center text-sm gap-6 container">
        <div className="flex items-center gap-2 font-semibold mr-auto">
          <CalendarRange className="size-6" />
          <span className="sr-only md:not-sr-only">Calendar</span>
        </div>
        <NavLink href="/">Explore</NavLink>
        <NavLink href="/reservations">Reservations</NavLink>
        <NavLink href="/my-events">My Events</NavLink>
        <NavLink href="/schedule">My Schedule</NavLink>
        <div className="ml-auto size-10">
          <Signout></Signout>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
