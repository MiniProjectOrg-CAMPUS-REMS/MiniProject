import { useEffect, useState } from 'react';
import api from '../../lib/api';

export default function EventsList() {
    const [events, setEvents] = useState([]);

    useEffect(() => {
        api.get('/events').then(res => setEvents(res.data));
    }, []);

    return (
        <div className="max-w-4xl mx-auto mt-10">
            <h1 className="text-3xl font-bold mb-6 text-gray-900">Upcoming Events</h1>

            <div className="space-y-6">
                {events.map((e: any) => (
                    <div key={e._id} className="bg-white p-6 rounded shadow">
                        <h2 className="text-xl font-bold">{e.title}</h2>
                        <p className="text-gray-700">{e.description}</p>
                        <p className="text-gray-500 mt-2">
                            📅 {new Date(e.date).toLocaleString()}
                        </p>
                        <p className="text-gray-700 mt-1">📍 {e.venue}</p>

                        {e.registrationLink && (
                            <a href={e.registrationLink} target="_blank" className="text-blue-600 underline mt-2 inline-block">
                                Register Here
                            </a>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
