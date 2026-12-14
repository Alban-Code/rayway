import { SignInForm } from "./SignInForm"
import { SignUpForm } from "./SignUpForm"

export type AuthMode = "signin" | "signup";

export type AuthFormProps = {
    mode: AuthMode
    onToggleMode: () => void
}

export function AuthForm({ mode, onToggleMode }: AuthFormProps) {
    const isSignIn = mode === "signin"
    return (
        <section className="auth-form-side" >
            <div className="auth-card">
                {isSignIn ? (
                    <>
                        <div className="auth-title">Welcome back</div>
                        <div className="auth-sub">
                            No account yet ?{" "}
                            <a onClick={onToggleMode} style={{ cursor: "pointer" }}>Create one</a>
                        </div>
                    </>
                ) : (
                    <>
                        <div className="auth-title">Create your account</div>
                        <div className="auth-sub">
                            Already have one?{" "}
                            <a onClick={onToggleMode} style={{ cursor: "pointer" }}>Sign in</a>
                        </div>
                    </>
                )}

                {isSignIn ? <SignInForm /> : <SignUpForm />}
            </div>
        </section >
    )
}