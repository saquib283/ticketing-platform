import LoadingSpinner from "../../components/ui/LoadingSpinner";

export default function Loading() {
    return (
        <div className="flex flex-col items-center justify-center min-h-[calc(100vh-10rem)] text-center p-6">
            <LoadingSpinner size="lg" />
            <p className="mt-4 text-gray-600">Loading your booking confirmation...</p>
        </div>
    );
}