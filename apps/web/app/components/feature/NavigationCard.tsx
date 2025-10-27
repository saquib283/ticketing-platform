import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import React from 'react';
import Card from '../../components/ui/Card';

interface NavCardProps {
    title: string;
    description: string;
    href: string;
    icon?: React.ReactNode;
}

export function NavCard({ title, description, href, icon }: NavCardProps) {
    return (
        <Link href={href} className="block group h-full focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 rounded-xl">
            <Card className="h-full hover:shadow-lg transition-shadow duration-200 p-0 flex flex-col"> { }
                <div className="p-5 flex-grow">
                    <div className="flex items-center mb-3">
                        {icon && <div className="mr-3 text-indigo-600">{icon}</div>}
                        <h3 className="text-lg font-semibold text-gray-800 group-hover:text-indigo-700">{title}</h3>
                    </div>
                    <p className="text-sm text-gray-600 mb-4">{description}</p>
                </div>
                <div className="mt-auto px-5 pb-4 text-sm font-medium text-indigo-600 group-hover:text-indigo-800 flex items-center justify-end">
                    Go <ArrowRight size={16} className="ml-1 transition-transform group-hover:translate-x-1" />
                </div>
            </Card>
        </Link>
    );
}