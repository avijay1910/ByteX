"use client";

import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import Button from './Button';
import { useState } from 'react';

const Navbar = () => {
    const { user, logout } = useAuth();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    return (
        <nav className="fixed top-0 w-full z-50 border-b border-white/10 bg-background/80 backdrop-blur-md">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                <Link href="/" className="text-2xl font-bold tracking-tighter text-white flex items-center gap-2">
                    <span className="text-primary">Byte</span>X
                </Link>

                {/* Desktop Menu */}
                <div className="hidden md:flex items-center gap-6">
                    <Link href="/courses" className="text-sm font-medium text-text-secondary hover:text-white transition-colors">
                        Courses
                    </Link>
                    {user ? (
                        <>
                            <Link href={user.role === 'ADMIN' ? '/admin' : '/dashboard'} className="text-sm font-medium text-text-secondary hover:text-white transition-colors">
                                Dashboard
                            </Link>
                            <div className="flex items-center gap-4">
                                <span className="text-sm text-text-secondary">Hi, {user.name || 'User'}</span>
                                <Button variant="outline" size="sm" onClick={logout}>
                                    Logout
                                </Button>
                            </div>
                        </>
                    ) : (
                        <div className="flex items-center gap-4">
                            <Link href="/login">
                                <Button variant="ghost" size="sm">Login</Button>
                            </Link>
                            <Link href="/register">
                                <Button variant="primary" size="sm">Get Started</Button>
                            </Link>
                        </div>
                    )}
                </div>

                {/* Mobile Menu Button */}
                <button className="md:hidden text-white" onClick={() => setIsMenuOpen(!isMenuOpen)}>
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        {isMenuOpen ? (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        ) : (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                        )}
                    </svg>
                </button>
            </div>

            {/* Mobile Menu */}
            {isMenuOpen && (
                <div className="md:hidden border-t border-white/10 bg-background p-4 flex flex-col gap-4">
                    <Link href="/courses" className="text-sm font-medium text-text-secondary hover:text-white">
                        Courses
                    </Link>
                    {user ? (
                        <>
                            <Link href={user.role === 'ADMIN' ? '/admin' : '/dashboard'} className="text-sm font-medium text-text-secondary hover:text-white">
                                Dashboard
                            </Link>
                            <Button variant="outline" size="sm" onClick={logout} className="w-full">
                                Logout
                            </Button>
                        </>
                    ) : (
                        <>
                            <Link href="/login">
                                <Button variant="ghost" size="sm" className="w-full justify-start">Login</Button>
                            </Link>
                            <Link href="/register">
                                <Button variant="primary" size="sm" className="w-full">Get Started</Button>
                            </Link>
                        </>
                    )}
                </div>
            )}
        </nav>
    );
};

export default Navbar;
