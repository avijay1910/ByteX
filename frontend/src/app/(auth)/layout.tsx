export default function AuthLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="flex items-center justify-center min-h-[calc(100vh-64px-300px)] py-20">
            {children}
        </div>
    );
}
