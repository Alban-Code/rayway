import { signOut, useSession } from "@/lib/auth-client"
import { Link, NavLink } from "react-router"
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";
import { useTheme } from "@/lib/hooks/useTheme";
import { Moon, Sun } from "lucide-react";

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
        "text-sm font-medium underline-offset-[10px] decoration-2 transition-colors hover:text-foreground hover:underline",
        isActive ? "text-foreground underline" : "text-muted-foreground",
    )

export function Navbar() {

    const { data } = useSession();
    const { theme, toggle } = useTheme();

    return (
        <nav className="app-chrome flex shrink-0 items-center justify-between h-14 px-6">
            <NavLink to="/" className="app-chrome__brand text-xl">Rayway</NavLink>

            <div className="flex items-center gap-6">
                <NavLink to="/" end className={navLinkClass}>Home</NavLink>
                <NavLink to="/cards" className={navLinkClass}>Cards</NavLink>
                {data && <NavLink to="decks" className={navLinkClass}>Decks</NavLink>}
            </div>



            <div className="flex items-center gap-2">
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={toggle}
                    aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
                >
                    {theme === "dark" ? <Sun /> : <Moon />}
                </Button>
                {data ? (
                    <>
                        <NavLink to="/account" className={navLinkClass}>Profile</NavLink>
                        <Button variant="ghost" size="sm" onClick={() => signOut()}>Sign out</Button>
                    </>
                ) : (
                    <Button asChild variant="ghost" size="sm">
                        <Link to="/sign-in">Sign In</Link>
                    </Button>
                )}
            </div>
        </nav>
    )
}