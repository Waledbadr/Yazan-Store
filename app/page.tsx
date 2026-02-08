import Link from 'next/link';
import { Store, Settings } from 'lucide-react';

export default function HomePage() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-400 via-purple-500 to-pink-500 p-4">
            <div className="text-center animate-bounce-in">
                <h1 className="text-6xl md:text-8xl font-black text-white mb-8 drop-shadow-2xl">
                    🛍️ متجر يزن
                </h1>
                <p className="text-2xl md:text-3xl text-white mb-12 font-semibold drop-shadow-lg">
                    تعلم التجارة الإلكترونية بطريقة ممتعة!
                </p>

                <div className="flex flex-col md:flex-row gap-6 justify-center items-center">
                    <Link href="/store">
                        <button className="btn btn-primary text-xl px-8 py-6 shadow-2xl hover:shadow-3xl">
                            <Store size={32} />
                            <span>المتجر 🎉</span>
                        </button>
                    </Link>

                    <Link href="/admin">
                        <button className="btn btn-accent text-xl px-8 py-6 shadow-2xl hover:shadow-3xl">
                            <Settings size={32} />
                            <span>الإدارة 📊</span>
                        </button>
                    </Link>
                </div>

                <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
                    {['🥤 عصيرات', '🍟 بطاطس', '🍪 بسكويتات'].map((item, idx) => (
                        <div
                            key={idx}
                            className="card text-center bg-white/90 backdrop-blur-sm transform hover:scale-105"
                            style={{ animationDelay: `${idx * 0.1}s` }}
                        >
                            <div className="text-5xl mb-2">{item.split(' ')[0]}</div>
                            <div className="text-xl font-bold text-gray-700">{item.split(' ')[1]}</div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
