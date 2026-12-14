import { signOut, useSession } from "@/lib/auth-client"
import { Link, NavLink } from "react-router"
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";

const navLinkClass = ({ isActive }: { isActive: boolean }) => cn("app-chrome__link", isActive && "active")

export function Navbar() {

    const { data } = useSession();

    return (
        <nav className="app-chrome flex shrink-0 items-center justify-between h-14 px-3 sm:px-6">
            <NavLink to="/" className="app-chrome__brand text-lg sm:text-xl">Rayway</NavLink>

            <div className="flex items-center sm:gap-1">
                {/* Sur téléphone, le logo mène à l'accueil et la page Profile permet de se déconnecter. */}
                <NavLink to="/" end className={(state) => cn(navLinkClass(state), "max-sm:hidden")}>Home</NavLink>
                <NavLink to="/cards" className={navLinkClass}>Cards</NavLink>
                {data && <NavLink to="decks" className={navLinkClass}>Decks</NavLink>}
            </div>



            <div className="flex items-center gap-2">
                {data ? (
                    <>
                        <NavLink to="/account" className={navLinkClass}>Profile</NavLink>
                        <button type="button" className="app-chrome__link cursor-pointer max-sm:hidden" onClick={() => signOut()}>Sign out</button>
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