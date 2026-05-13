import Link from "next/link";

export default function UserLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      <header className="border-b border-gray-800 px-6 py-4 flex items-center gap-3 text-sm">
        <Link href="/" className="text-gray-400 hover:text-white transition-colors">
          Users
        </Link>
        <span className="text-gray-700">/</span>
        <UserIdBreadcrumb params={params} />
      </header>
      <main className="max-w-5xl mx-auto px-6 py-8">{children}</main>
    </div>
  );
}

async function UserIdBreadcrumb({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <span className="font-mono text-gray-300">{id}</span>;
}
