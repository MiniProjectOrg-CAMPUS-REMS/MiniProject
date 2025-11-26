import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import api from '../../lib/api';

export default function FacultyDashboard() {
    const [user, setUser] = useState<any>(null);
    const [pendingPapers, setPendingPapers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const userData = localStorage.getItem('user');
        if (!userData) {
            router.push('/login');
            return;
        }
        const parsedUser = JSON.parse(userData);
        if (parsedUser.role !== 'faculty') {
            router.push('/');
            return;
        }
        setUser(parsedUser);
        fetchPendingPapers();
    }, []);

    const fetchPendingPapers = async () => {
        try {
            setLoading(true);
            const res = await api.get('/admin/pending-papers');
            setPendingPapers(res.data);
        } catch (err: any) {
            console.error('Failed to fetch pending papers', err);
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (paperId: string) => {
        if (!confirm('Are you sure you want to approve this paper?')) return;

        try {
            await api.patch(`/admin/approve-paper/${paperId}`);
            alert('Paper approved successfully!');
            fetchPendingPapers();
        } catch (err: any) {
            alert(err.response?.data?.message || 'Failed to approve paper');
        }
    };

    const handleReject = async (paperId: string) => {
        if (!confirm('Are you sure you want to reject this paper?')) return;

        try {
            await api.patch(`/admin/reject-paper/${paperId}`);
            alert('Paper rejected');
            fetchPendingPapers();
        } catch (err: any) {
            alert(err.response?.data?.message || 'Failed to reject paper');
        }
    };

    if (!user) return null;

    return (
        <div className="min-h-screen bg-gray-50">
            <nav className="bg-white shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <h1 className="text-xl font-bold text-gray-800">Faculty Dashboard</h1>
                        <div className="flex items-center gap-4">
                            <span className="text-sm text-gray-600">{user.fullName}</span>
                            <button
                                onClick={() => {
                                    localStorage.removeItem('token');
                                    localStorage.removeItem('user');
                                    router.push('/login');
                                }}
                                className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition"
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="mb-8">
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Welcome, {user.fullName}!</h2>
                    <p className="text-gray-600">Manage papers and review submissions from your department.</p>
                </div>

                {/* Quick Actions */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <Link href="/upload/paper" className="block p-6 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700 transition text-center">
                        <div className="text-4xl mb-2">📝</div>
                        <h3 className="text-xl font-bold mb-1">Upload Paper</h3>
                        <p className="text-blue-100">Submit your research</p>
                    </Link>

                    <Link href="/browse-papers" className="block p-6 bg-green-600 text-white rounded-lg shadow hover:bg-green-700 transition text-center">
                        <div className="text-4xl mb-2">📚</div>
                        <h3 className="text-xl font-bold mb-1">Browse Papers</h3>
                        <p className="text-green-100">View approved publications</p>
                    </Link>

                    <Link href="/events" className="block p-6 bg-purple-600 text-white rounded-lg shadow hover:bg-purple-700 transition text-center">
                        <div className="text-4xl mb-2">📅</div>
                        <h3 className="text-xl font-bold mb-1">Events</h3>
                        <p className="text-purple-100">Manage and view events</p>
                    </Link>
                </div>

                {/* Pending Papers Section */}
                <div className="bg-white p-6 rounded-lg shadow">
                    <h3 className="text-xl font-bold text-gray-800 mb-4">
                        Pending Papers for Review ({pendingPapers.length})
                    </h3>

                    {loading ? (
                        <div className="text-center py-8">
                            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                            <p className="mt-2 text-gray-600">Loading...</p>
                        </div>
                    ) : pendingPapers.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                            <p>No pending papers to review</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {pendingPapers.map((paper: any) => (
                                <div key={paper._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                                    <div className="flex justify-between items-start">
                                        <div className="flex-1">
                                            <h4 className="text-lg font-semibold text-gray-900 mb-2">{paper.title}</h4>
                                            <p className="text-gray-600 text-sm mb-3">{paper.abstract}</p>
                                            <div className="flex flex-wrap gap-3 text-sm text-gray-500">
                                                <span>👤 {paper.submittedBy?.fullName}</span>
                                                <span>🏢 {paper.departmentId?.name}</span>
                                                <span>📅 {paper.year}</span>
                                                <span>📄 {paper.type}</span>
                                            </div>
                                        </div>
                                        <div className="flex gap-2 ml-4">
                                            <button
                                                onClick={() => handleApprove(paper._id)}
                                                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition text-sm font-medium"
                                            >
                                                ✓ Approve
                                            </button>
                                            <button
                                                onClick={() => handleReject(paper._id)}
                                                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition text-sm font-medium"
                                            >
                                                ✗ Reject
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
