import Link from 'next/link';
import { IBooking } from '../../types/types';
import { formatDate, safeParseFloat } from '../../utils/utils';
import { Calendar, Ticket, Hash, Tag, Info } from 'lucide-react';
import Card from '../ui/Card';

interface BookingListItemProps {
    booking: IBooking;
}

export default function BookingListItem({ booking }: BookingListItemProps) {
    const pricePaidPerTicket = (safeParseFloat(booking.pricePaid) / booking.quantity).toFixed(2);
    const eventName = booking.event?.name ?? `Event #${booking.eventId}`;
    const eventDate = booking.event?.date ? formatDate(booking.event.date) : 'Date Unknown';

    return (
        <Card className="mb-4 p-0"> { }
            <div className="p-4 sm:p-6">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-4 border-b pb-3">
                    <h3 className="text-lg font-semibold text-indigo-700 mb-2 sm:mb-0 truncate" title={eventName}>
                        {eventName}
                    </h3>
                    <span className="text-xs font-mono bg-gray-100 text-gray-600 px-2 py-1 rounded">
                        Booking #{booking.id}
                    </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm text-gray-700">
                    <p className="flex items-center">
                        <Calendar size={16} className="mr-2 text-gray-500 flex-shrink-0" /> {eventDate}
                    </p>
                    <p className="flex items-center">
                        <Ticket size={16} className="mr-2 text-gray-500 flex-shrink-0" /> {booking.quantity} Ticket(s)
                    </p>
                    <p className="flex items-center">
                        <Tag size={16} className="mr-2 text-gray-500 flex-shrink-0" /> Price Paid: ${pricePaidPerTicket} / ticket
                    </p>
                    <p className="flex items-center font-semibold">
                        <Hash size={16} className="mr-2 text-gray-500 flex-shrink-0" /> Total Paid: ${safeParseFloat(booking.pricePaid).toFixed(2)}
                    </p>
                </div>
                { }
                <div className="mt-4 pt-3 border-t text-right">
                    <Link
                        href={`/events/${booking.eventId}`}
                        className="inline-flex items-center text-sm text-indigo-600 hover:text-indigo-800 hover:underline transition-colors"
                    >
                        View Event Details <Info size={14} className="ml-1" />
                    </Link>
                </div>
            </div>
        </Card>
    );
}