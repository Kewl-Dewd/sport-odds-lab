// Students must be in a class before they can open Markets or place a bet.
// Instructors and admins (including in Student view) pass straight through.
import { Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useActiveClass } from "@/context/ClassContext";
import { JoinClassCard } from "@/components/student/JoinClassCard";

export function RequireClass({ children }: { children: JSX.Element }) {
  const { isInstructorAccount, isPlatformAdminAccount } = useAuth();
  const { enrollments, isLoading } = useActiveClass();
  if (isInstructorAccount || isPlatformAdminAccount) return children;
  if (isLoading) return null;
  if (enrollments.length > 0) return children;
  return (
    <div className="container max-w-2xl py-10 space-y-4">
      <JoinClassCard />
      <p className="text-sm text-muted-foreground">
        You need to be in a class to open Markets and place bets. You can read the lessons in{" "}
        <Link to="/learn" className="text-primary underline">Learning</Link> while you wait for your join code.
      </p>
    </div>
  );
}
