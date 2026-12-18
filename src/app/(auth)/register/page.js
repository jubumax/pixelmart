import RegisterForm from "@/components/auth/RegisterForm";

export const metadata = { title: "Create account | PixelMart" };

export default function RegisterPage() {
    return (
        <div>
            <h1 className="heading-section">Create your account</h1>

            <p className="mt-3 text-muted-foreground">
                Join PixelMart to buy premium digital assets or start selling your own.
            </p>

            <div className="mt-8">
                <RegisterForm />
            </div>
        </div>
    );
}