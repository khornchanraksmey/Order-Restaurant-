import { Calendar, ArrowRight, BookOpen } from 'lucide-react';

interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  image: string;
  author: string;
  date: string;
  category: string;
  readTime: string;
}

const blogPosts: BlogPost[] = [
  {
    id: '1',
    title: 'Top 5 Healthy Food Choices for Busy Professionals',
    excerpt: 'Discover nutritious meals that are quick to order and deliver on your promise to eat healthier...',
    image: 'https://images.pexels.com/photos/1092730/pexels-photo-1092730.jpeg',
    author: 'Sofia Chen',
    date: 'January 10, 2025',
    category: 'Nutrition',
    readTime: '5 min read',
  },
  {
    id: '2',
    title: 'Behind the Scenes: How Our Partner Restaurants Prepare Your Meals',
    excerpt: 'Get an inside look at the process and care that goes into preparing every single order...',
    image: 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg',
    author: 'Marco Rossi',
    date: 'January 8, 2025',
    category: 'Stories',
    readTime: '7 min read',
  },
  {
    id: '3',
    title: 'New Menu Additions: Fresh Flavors from Around the World',
    excerpt: 'Explore our latest menu updates featuring cuisines from Italian to Thai to Mediterranean...',
    image: 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg',
    author: 'Priya Patel',
    date: 'January 5, 2025',
    category: 'Updates',
    readTime: '4 min read',
  },
  {
    id: '4',
    title: 'Sustainability at FoodHub: Our Commitment to the Environment',
    excerpt: 'Learn about our initiatives to reduce waste, use sustainable packaging, and support local farms...',
    image: 'https://images.pexels.com/photos/5474283/pexels-photo-5474283.jpeg',
    author: 'Ahmed Hassan',
    date: 'January 3, 2025',
    category: 'Sustainability',
    readTime: '6 min read',
  },
  {
    id: '5',
    title: 'Food Trends We Saw in 2024 and What\'s Coming Next',
    excerpt: 'From plant-based innovations to global fusion cuisine, explore the food trends shaping restaurants...',
    image: 'https://images.pexels.com/photos/1624487/pexels-photo-1624487.jpeg',
    author: 'Sofia Chen',
    date: 'December 28, 2024',
    category: 'Trends',
    readTime: '8 min read',
  },
  {
    id: '6',
    title: 'Customer Spotlight: How FoodHub Changed Daily Routines',
    excerpt: 'Real stories from our customers about how convenient food delivery improved their lives...',
    image: 'https://images.pexels.com/photos/1092730/pexels-photo-1092730.jpeg',
    author: 'Priya Patel',
    date: 'December 25, 2024',
    category: 'Community',
    readTime: '5 min read',
  },
];

export default function BlogPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <section className="bg-gradient-to-br from-purple-600 to-purple-800 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center animate-fadeIn">
          <BookOpen size={48} className="mx-auto mb-4" />
          <h1 className="text-5xl md:text-6xl font-bold mb-6">1995 Atmosphére Bistro</h1>
          <p className="text-xl text-white/90">
            Stories, tips, and updates from the world of food delivery
          </p>
        </div>
      </section>

      {blogPosts.length > 0 && (
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {blogPosts.map((post, index) => (
                <article
                  key={post.id}
                  className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-2 animate-fadeIn"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <div className="relative h-48 overflow-hidden group">
                    <img
                      src={post.image}
                      alt={post.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                    <div className="absolute top-4 left-4 bg-[#27AE60] text-white px-4 py-1 rounded-full text-sm font-semibold">
                      {post.category}
                    </div>
                  </div>

                  <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-800 mb-3 line-clamp-2">
                      {post.title}
                    </h3>
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">{post.excerpt}</p>

                    <div className="flex items-center justify-between mb-4 text-sm text-gray-500">
                      <div className="flex items-center space-x-4">
                        <span className="flex items-center space-x-1">
                          <Calendar size={14} />
                          <span>{post.date}</span>
                        </span>
                        <span>{post.readTime}</span>
                      </div>
                    </div>

                    <div className="border-t pt-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">By {post.author}</span>
                        <button className="text-[#27AE60] hover:text-[#229954] font-semibold flex items-center space-x-1 transition-colors">
                          <span>Read</span>
                          <ArrowRight size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
