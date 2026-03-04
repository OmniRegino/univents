import { signOut } from "@/auth";
import { Button } from "./ui/button";

export default function Signout() {
  const signOutUser = async () => {
    "use server";
    await signOut();
  };
  return (
    <form action={signOutUser}>
      <Button type="submit">Sign Out</Button>
    </form>
  );
}
