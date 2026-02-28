import Link from 'next/link';
import Navbar from './components/Navbar';

const features = [
  {
    icon: '📅',
    title: 'Community Events',
    description:
      'Find playdates, story times, sports sign-ups, and neighbourhood events all in one place.',
  },
  {
    icon: '📚',
    title: 'Family Resources',
    description:
      'Curated local resources — parks, libraries, tutors, and after-school programs — rated by Alger Heights parents.',
  },
  {
    icon: '💬',
    title: 'Neighbourhood Board',
    description:
      'Post questions, share recommendations, and connect with the families next door.',
  },
  {
    icon: '🔔',
    title: 'Instant Alerts',
    description:
      'Get notified about school closings, safety updates, and last-minute event changes.',
  },
];

export default function HomePage() {
  return (
    <>
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-amber-100 via-orange-50 to-amber-50 py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 text-center">
          <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-brand-600">
            Alger Heights Neighbourhood
          </p>
          <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 sm:text-6xl">
            The Kids Corner{' '}
            <span className="text-brand-500">for Every Family</span>
          </h1>
          <p className="mt-6 mx-auto max-w-2xl text-lg text-gray-600">
            One friendly hub where Alger Heights parents discover events, share
            resources, and stay connected — built by the community, for the community.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/signup"
              className="rounded-full bg-brand-500 px-8 py-3 text-base font-semibold text-white shadow hover:bg-brand-600 transition-colors"
            >
              Join for Free
            </Link>
            <Link
              href="/events"
              className="rounded-full border border-brand-300 bg-white px-8 py-3 text-base font-semibold text-brand-700 hover:bg-amber-50 transition-colors"
            >
              Browse Events
            </Link>
          </div>
        </div>

        {/* Decorative blobs */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-20 -right-20 h-96 w-96 rounded-full bg-orange-200 opacity-30 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-20 -left-20 h-80 w-80 rounded-full bg-amber-300 opacity-20 blur-3xl"
        />
      </section>

      {/* Features */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-3xl font-bold text-gray-900 mb-12">
            Everything your family needs, in one place
          </h2>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f) => (
              <div
                key={f.title}
                className="rounded-2xl border border-amber-100 bg-amber-50 p-6 text-center hover:shadow-md transition-shadow"
              >
                <div className="mb-4 text-4xl">{f.icon}</div>
                <h3 className="mb-2 text-lg font-semibold text-gray-900">{f.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-brand-500 py-16 text-center text-white">
        <div className="mx-auto max-w-2xl px-4">
          <h2 className="text-3xl font-bold mb-4">Ready to get connected?</h2>
          <p className="mb-8 text-amber-100">
            Join hundreds of Alger Heights families already using Kids Corner.
          </p>
          <Link
            href="/signup"
            className="inline-block rounded-full bg-white px-8 py-3 font-semibold text-brand-600 hover:bg-amber-50 transition-colors"
          >
            Create Your Free Account
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 py-8 text-center text-sm text-gray-400">
        <p>© {new Date().getFullYear()} Alger Heights Kids Corner. Made with ❤️ for the neighbourhood.</p>
      </footer>
    </>
  );
}
