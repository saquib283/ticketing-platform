import Link from 'next/link';
import { IEvent } from '../../types/types';
import { formatDate, safeParseFloat } from '../../utils/utils';
import { Ticket, Calendar, MapPin, ArrowRight } from 'lucide-react';
import Card from '../ui/Card';

interface EventCardProps {
    event: IEvent;
}

export default function EventCard({ event }: EventCardProps) {

    let displayPrice = 'N/A';
    const parsedPrice = safeParseFloat(event.currentPrice, NaN);
    if (!isNaN(parsedPrice)) {
        displayPrice = parsedPrice.toFixed(2);
    } else {

        const parsedBasePrice = safeParseFloat(event.basePrice, NaN);
        if (!isNaN(parsedBasePrice)) {
            displayPrice = parsedBasePrice.toFixed(2);
        }
    }

    const isSoldOut = event.ticketsRemaining <= 0;

    return (
        <Link href={`/events/${event.id}`} className="block group h-full focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 rounded-xl">
            { }
            <Card className="hover:shadow-xl transition-shadow duration-300 h-full flex flex-col p-0"> { }
                { }
                { }

                { }
                <div className="p-5 flex flex-col flex-grow">
                    <h2 className="text-xl font-semibold text-indigo-700 group-hover:text-indigo-900 mb-2 truncate" title={event.name}>
                        {event.name}
                    </h2>
                    <div className="text-sm text-gray-600 space-y-2 mb-4 flex-grow">
                        <p className="flex items-center">
                            <Calendar size={16} className="mr-2 text-gray-500 flex-shrink-0" /> {formatDate(event.date)}
                        </p>
                        <p className="flex items-center">
                            <MapPin size={16} className="mr-2 text-gray-500 flex-shrink-0" /> {event.venue}
                        </p>
                    </div>
                    { }
                    <div className="mt-auto border-t pt-3 flex justify-between items-center text-sm">
                        <span className={`font-medium flex items-center ${isSoldOut ? 'text-red-600' : 'text-green-600'}`}>
                            <Ticket size={16} className="mr-2 flex-shrink-0" />
                            {isSoldOut ? 'Sold Out' : `${event.ticketsRemaining} Available`}
                        </span>
                        <span className="text-lg font-bold text-indigo-600">
                            ${displayPrice}
                        </span>
                    </div>
                    { }
                    <div className="text-xs text-indigo-500 mt-2 flex items-center justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                        View Details <ArrowRight size={12} className="ml-1" />
                    </div>
                </div>
            </Card>
        </Link>
    );
}