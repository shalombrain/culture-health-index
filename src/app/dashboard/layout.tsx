import Link from "next/link";
import { signOut } from "@/app/actions/auth";
import { DraftBanner, Footer, Header } from "@/components/site-chrome";

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <>
      <DraftBanner />
      <Header
        right={
          <>
            <Link href="/dashboard" className="hover:text-ink">
              Dashboard
            </Link>
            <Link href="/dashboard/settings" className="hover:text-ink">
              Settings
            </Link>
            <form action={signOut}>
              <button type="submit" className="hover:text-ink">
                Sign out
              </button>
            </form>
          </>
        }
      />
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 pb-24 pt-4">{children}</main>
      <Footer />
    </>
  );
}
