import Link from 'next/link';

export default function Navbar() {
  return (
    <header className="bg-white shadow-sm">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl">🏘️</span>
            <span className="font-bold text-brand-700 text-lg leading-tight">
              Alger Heights<br className="hidden sm:block" />{' '}
              <span className="text-brand-500">Kids Corner</span>
            </span>
          </Link>

          <nav className="flex items-center gap-6 text-sm font-medium text-gray-600">
            <Link href="/events" className="hover:text-brand-600 transition-colors">
              Events
            </Link>
            <Link href="/resources" className="hover:text-brand-600 transition-colors">
              Resources
            </Link>
            <Link
              href="/login"
              className="rounded-full bg-brand-500 px-4 py-2 text-white hover:bg-brand-600 transition-colors"
            >
              Sign In
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
