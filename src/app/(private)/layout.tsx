import { ReactNode } from "react";

export default function PrivateLayout({ children }: { children: ReactNode }) {
  return <section className="px-6 my-6">{children}</section>;
}
