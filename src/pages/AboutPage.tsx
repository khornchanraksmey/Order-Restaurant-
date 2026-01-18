import { Award, Users, Heart, Globe } from 'lucide-react';

interface TeamMember {
  name: string;
  role: string;
}

const teamMembers: TeamMember[] = [
  {
    name: 'Chhen Soklai',
    role: 'Web Design',
  },
  {
    name: 'Khoeurnkosol Roza',
    role: 'Web Design',
  },
  {
    name: 'Khoeurb So Kheang',
    role: 'Web Design',
  },
  {
    name: 'Khon Solida',
    role: 'Web Design',
  },
  {
    name: 'Khorn chanraksmey',
    role: 'Web Design',
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <section className="bg-gradient-to-br from-[#27AE60] to-[#229954] text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center animate-fadeIn">
          <h1 className="text-5xl md:text-6xl font-bold mb-6">About 1995 Atmosphére Bistro</h1>
          <p className="text-xl text-white/90 max-w-2xl mx-auto">
            Connecting food lovers with their favorite restaurants, delivering happiness with every order.
          </p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="animate-slideUp">
              <h2 className="text-4xl font-bold text-gray-800 mb-6">Our Story</h2>
              <div className="space-y-8 max-w-2xl">
                <div className="relative pl-8 border-l-4 border-amber-500">
                  <span className="absolute -left-[11px] top-0 flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 ring-4 ring-white"></span>
                  <h3 className="text-2xl font-serif font-bold text-gray-900 mb-2">Since 1995</h3>
                  <p className="text-gray-600 text-lg leading-relaxed">
                    <span className="font-semibold text-gray-900">Atmosphére Bistrot</span> was founded with a simple mission: to offer a cozy, authentic dining experience. What started as a charming local bistro has grown into a beloved spot for food enthusiasts seeking quality, ambiance, and unforgettable flavors.
                  </p>
                </div>

                <div className="relative pl-8 border-l-4 border-blue-500">
                  <span className="absolute -left-[11px] top-0 flex h-5 w-5 items-center justify-center rounded-full bg-blue-500 ring-4 ring-white"></span>
                  <h3 className="text-2xl font-serif font-bold text-gray-900 mb-2">Our Philosophy</h3>
                  <p className="text-gray-600 text-lg leading-relaxed">
                    We pride ourselves on sourcing the finest local ingredients and crafting each dish with passion. Our unique atmosphere brings together the <span className="italic">love of food and culture</span>, driven by a commitment to excellence and hospitality.
                  </p>
                </div>
              </div>
              <p className="text-gray-600 text-lg leading-relaxed">
                Today, we’re proud to welcome guests from near and far, offering a memorable experience where great food, great conversation, and a great atmosphere come together.
              </p>
            </div>
            <div className="relative h-96 rounded-2xl overflow-hidden shadow-xl animate-slideUp" style={{ animationDelay: '0.1s' }}>
              <img
                src="https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg"
                alt="Restaurant"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-center text-gray-800 mb-12">Our Values</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: <Heart className="text-[#27AE60]" size={32} />,
                title: 'Quality First',
                description: 'We never compromise on the quality of food and service.',
              },
              {
                icon: <Award className="text-[#5DADE2]" size={32} />,
                title: 'Excellence',
                description: 'Striving for excellence in every aspect of our business.',
              },
              {
                icon: <Users className="text-orange-500" size={32} />,
                title: 'Community',
                description: 'Supporting local restaurants and our vibrant community.',
              },
              {
                icon: <Globe className="text-purple-500" size={32} />,
                title: 'Innovation',
                description: 'Continuously improving through technology and creativity.',
              },
            ].map((value, index) => (
              <div
                key={index}
                className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition-all animate-fadeIn"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="mb-4">{value.icon}</div>
                <h3 className="text-xl font-bold text-gray-800 mb-3">{value.title}</h3>
                <p className="text-gray-600">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-center text-gray-800 mb-12">Meet Our Team</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-8">
            {teamMembers.map((member, index) => (
              <div
                key={index}
                className="bg-gray-50 rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-2 animate-fadeIn"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="h-64 overflow-hidden">
                  <img
                    alt={member.name}
                    className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                  />
                </div>
                <div className="p-6 text-center">
                  <h3 className="text-xl font-bold text-gray-800 mb-1">{member.name}</h3>
                  <p className="text-[#27AE60] font-semibold mb-3">{member.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
