import Link from 'next/link';
import Button from '@/components/Button';

export default function Home() {
  return (
    <div className="flex flex-col gap-20 pb-20">
      {/* Hero Section */}
      <section className="relative h-[600px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-hero-glow opacity-50 z-0" />
        <div className="absolute inset-0 bg-[url('/assets/hero_pattern.svg')] opacity-10 z-0" />

        <div className="container mx-auto px-4 relative z-10 text-center">
          <h1 className="text-5xl md:text-7xl font-bold tracking-tighter mb-6 bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">
            Learn. Upskill. <span className="text-primary">Succeed.</span>
          </h1>
          <p className="text-xl text-text-secondary max-w-2xl mx-auto mb-8">
            Master in-demand tech skills with world-class online courses.
            From Cybersecurity to AI, we have it all.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link href="/courses">
              <Button size="lg" variant="primary">Explore Courses</Button>
            </Link>
            <Link href="/register">
              <Button size="lg" variant="secondary">Join for Free</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { title: 'Expert Instructors', desc: 'Learn from industry professionals who have worked at top tech companies.' },
            { title: 'Hands-on Projects', desc: 'Build real-world projects to add to your portfolio and showcase your skills.' },
            { title: 'Career Growth', desc: 'Get certified and advance your career with our recognized curriculum.' },
          ].map((feature, i) => (
            <div key={i} className="p-6 rounded-2xl bg-surface border border-white/5 hover:border-primary/50 transition-colors">
              <h3 className="text-xl font-bold mb-2 text-white">{feature.title}</h3>
              <p className="text-text-secondary">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4">
        <div className="rounded-3xl bg-gradient-to-r from-primary/20 to-purple-500/20 border border-white/10 p-12 text-center relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-white">Ready to start your journey?</h2>
            <p className="text-text-secondary mb-8 max-w-xl mx-auto">
              Join thousands of students already learning on ByteX. Get unlimited access to all courses.
            </p>
            <Link href="/register">
              <Button size="lg" variant="primary">Get Started Now</Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
