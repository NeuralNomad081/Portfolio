import type { Metadata } from "next";
import OwnerStats from "@/components/OwnerStats";

export const metadata: Metadata = {
    title: "Site stats",
    robots: { index: false, follow: false },
};

export default function StatsPage() {
    return (
        <main className="min-h-screen px-5 pt-32 pb-24 md:px-10">
            <OwnerStats />
        </main>
    );
}
