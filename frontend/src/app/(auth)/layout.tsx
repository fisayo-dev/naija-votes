export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <div className="container-page flex flex-1 items-start justify-center py-16 sm:items-center sm:py-24">{children}</div>;
}
