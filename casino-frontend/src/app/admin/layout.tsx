"use client";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import "@/styles/adminFooter.css";

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const { data: session, status } = useSession();
    const router = useRouter();

    useEffect(() => {
        if (status === "authenticated" && !session?.user?.is_superuser) {
            router.push("/");
        }
    }, [session, status, router]);

    if (status === "loading") {
        return <div className="text-center mt-5">Loading...</div>;
    }

    if (!session?.user?.is_superuser) {
        return <div className="text-center mt-5">Access denied</div>;
    }

    return (
        <div className="admin-layout">
            <div className="container-fluid">
                <div className="row">
                    {/* Main content */}
                    <main className="col-12 px-md-4">
                        {children}
                    </main>
                </div>
            </div>
        </div>
    );
} 