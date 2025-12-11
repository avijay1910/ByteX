import Link from 'next/link';

const Footer = () => {
    return (
        <footer className="border-t border-white/10 bg-background py-12">
            <div className="container mx-auto px-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    <div>
                        <Link href="/" className="text-2xl font-bold tracking-tighter text-white flex items-center gap-2 mb-4">
                            <span className="text-primary">Byte</span>X
                        </Link>
                        <p className="text-text-secondary text-sm">
                            Master in-demand tech skills with world-class online courses. Learn. Upskill. Succeed.
                        </p>
                    </div>

                    <div>
                        <h3 className="font-semibold text-white mb-4">Platform</h3>
                        <ul className="space-y-2 text-sm text-text-secondary">
                            <li><Link href="/courses" className="hover:text-primary">Browse Courses</Link></li>
                            <li><Link href="/mentors" className="hover:text-primary">Mentors</Link></li>
                            <li><Link href="/pricing" className="hover:text-primary">Pricing</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="font-semibold text-white mb-4">Company</h3>
                        <ul className="space-y-2 text-sm text-text-secondary">
                            <li><Link href="/about" className="hover:text-primary">About Us</Link></li>
                            <li><Link href="/careers" className="hover:text-primary">Careers</Link></li>
                            <li><Link href="/blog" className="hover:text-primary">Blog</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="font-semibold text-white mb-4">Legal</h3>
                        <ul className="space-y-2 text-sm text-text-secondary">
                            <li><Link href="/terms" className="hover:text-primary">Terms of Service</Link></li>
                            <li><Link href="/privacy" className="hover:text-primary">Privacy Policy</Link></li>
                            <li><Link href="/cookies" className="hover:text-primary">Cookie Policy</Link></li>
                        </ul>
                    </div>
                </div>
                <div className="mt-12 pt-8 border-t border-white/10 text-center text-sm text-text-secondary">
                    &copy; {new Date().getFullYear()} ByteX. All rights reserved.
                </div>
            </div>
        </footer>
    );
};

export default Footer;
