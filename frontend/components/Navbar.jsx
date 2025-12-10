'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import {
    HomeIcon,
    ClockIcon,
    ChartBarIcon,
    UserIcon,
    ArrowRightOnRectangleIcon,
    Bars3Icon,
    XMarkIcon
} from '@heroicons/react/24/outline';

export default function Navbar() {
    const { user, logout } = useAuth();
    const pathname = usePathname();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    // Don't show navbar if not logged in
    if (!user) return null;

    const navigation = [
        { name: 'Dashboard', href: '/dashboard', icon: HomeIcon },
        { name: 'Focus Timer', href: '/focus', icon: ClockIcon },
        { name: 'Quiz', href: '/quiz', icon: ChartBarIcon },
        { name: 'Progress', href: '/progress', icon: ChartBarIcon },
        { name: 'Profile', href: '/profile', icon: UserIcon },
    ];

    const isActive = (path) => pathname === path;

    return (
        <nav className="bg-gray-800/50 backdrop-blur-lg border-b border-gray-700 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <div className="flex-shrink-0">
                        <Link href="/dashboard" className="flex items-center">
                            <span className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                                FocusForge
                            </span>
                        </Link>
                    </div>

                    {/* Desktop Navigation */}
                    <div className="hidden md:block">
                        <div className="ml-10 flex items-baseline space-x-4">
                            {navigation.map((item) => {
                                const active = isActive(item.href);
                                return (
                                    <Link
                                        key={item.name}
                                        href={item.href}
                                        className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 ${active
                                            ? 'bg-gray-900 text-white shadow-lg shadow-blue-500/20'
                                            : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                                            }`}
                                    >
                                        <item.icon className={`h-5 w-5 mr-2 ${active ? 'text-blue-400' : 'text-gray-400'}`} />
                                        {item.name}
                                    </Link>
                                );
                            })}
                        </div>
                    </div>

                    {/* Logout Button (Desktop) */}
                    <div className="hidden md:block">
                        <button
                            onClick={logout}
                            className="flex items-center px-3 py-2 rounded-md text-sm font-medium text-gray-300 hover:bg-red-500/10 hover:text-red-400 transition-colors"
                        >
                            <ArrowRightOnRectangleIcon className="h-5 w-5 mr-2" />
                            Logout
                        </button>
                    </div>

                    {/* Mobile menu button */}
                    <div className="-mr-2 flex md:hidden">
                        <button
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                            className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-white hover:bg-gray-700 focus:outline-none"
                        >
                            <span className="sr-only">Open main menu</span>
                            {isMobileMenuOpen ? (
                                <XMarkIcon className="block h-6 w-6" aria-hidden="true" />
                            ) : (
                                <Bars3Icon className="block h-6 w-6" aria-hidden="true" />
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            {isMobileMenuOpen && (
                <div className="md:hidden bg-gray-800 border-b border-gray-700">
                    <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
                        {navigation.map((item) => {
                            const active = isActive(item.href);
                            return (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className={`flex items-center px-3 py-2 rounded-md text-base font-medium ${active
                                        ? 'bg-gray-900 text-white'
                                        : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                                        }`}
                                >
                                    <item.icon className={`h-5 w-5 mr-3 ${active ? 'text-blue-400' : 'text-gray-400'}`} />
                                    {item.name}
                                </Link>
                            );
                        })}
                        <button
                            onClick={() => {
                                setIsMobileMenuOpen(false);
                                logout();
                            }}
                            className="w-full flex items-center px-3 py-2 rounded-md text-base font-medium text-gray-300 hover:bg-red-500/10 hover:text-red-400"
                        >
                            <ArrowRightOnRectangleIcon className="h-5 w-5 mr-3" />
                            Logout
                        </button>
                    </div>
                </div>
            )}
        </nav>
    );
}
