import { Truck, Clock, MapPin} from 'lucide-react';

export default function DeliveryPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <section className="bg-gradient-to-br from-[#27AE60] to-[#229954] text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center animate-fadeIn">
          <Truck size={48} className="mx-auto mb-4" />
          <h1 className="text-5xl md:text-6xl font-bold mb-6">Delivery Information</h1>
          <p className="text-xl text-white/90">Fast, reliable delivery to your doorstep</p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-center text-gray-800 mb-12">How It Works</h2>
          <div className="grid md:grid-cols-4 gap-8">
            {[
              {
                step: 1,
                title: 'Place Your Order',
                description: 'Browse our menu, customize your items, and checkout securely',
                icon: '📱',
              },
              {
                step: 2,
                title: 'Confirmation',
                description: 'Restaurant confirms and starts preparing your delicious food',
                icon: '✓',
              },
              {
                step: 3,
                title: 'On the Way',
                description: 'Real-time tracking shows exactly where your delivery is',
                icon: '🚗',
              },
              {
                step: 4,
                title: 'Delivered',
                description: 'Enjoy your fresh, hot meal straight to your door',
                icon: '🎉',
              },
            ].map((item, index) => (
              <div
                key={index}
                className="relative animate-fadeIn"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="bg-gray-50 p-8 rounded-2xl text-center hover:shadow-lg transition-shadow">
                  <div className="text-5xl mb-4">{item.icon}</div>
                  <div className="bg-[#27AE60] text-white w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                    {item.step}
                  </div>
                  <h3 className="text-xl font-bold text-gray-800 mb-3">{item.title}</h3>
                  <p className="text-gray-600">{item.description}</p>
                </div>
                {index < 3 && (
                  <div className="hidden md:block absolute top-16 -right-4 text-[#27AE60] text-3xl">→</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-gradient-to-br from-[#27AE60]/10 to-[#5DADE2]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-center text-gray-800 mb-12">Delivery Zones & Times</h2>
          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-white p-8 rounded-2xl shadow-lg animate-slideUp">
              <div className="flex items-center space-x-3 mb-6">
                <MapPin className="text-[#27AE60]" size={28} />
                <h3 className="text-2xl font-bold text-gray-800">Delivery Zones</h3>
              </div>
              <div className="space-y-4">
                {[
                  { zone: 'Zone 1: Downtown', time: '20-30 min' },
                  { zone: 'Zone 2: Midtown', time: '25-35 min' },
                  { zone: 'Zone 3: Uptown', time: '30-40 min' },
                  { zone: 'Zone 4: Suburbs', time: '35-50 min' },
                  { zone: 'Zone 5: Extended Area', time: '45-60 min' },
                ].map((item, index) => (
                  <div key={index} className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
                    <span className="font-semibold text-gray-800">{item.zone}</span>
                    <span className="text-[#27AE60] font-bold">{item.time}</span>
                  </div>
                ))}
              </div>
            </div>

            <div
              className="bg-white p-8 rounded-2xl shadow-lg animate-slideUp"
              style={{ animationDelay: '0.1s' }}
            >
              <div className="flex items-center space-x-3 mb-6">
                <Clock className="text-[#5DADE2]" size={28} />
                <h3 className="text-2xl font-bold text-gray-800">Delivery Hours</h3>
              </div>
              <div className="space-y-4">
                {[
                  { day: 'Monday - Friday', hours: '10:00 AM - 11:00 PM' },
                  { day: 'Saturday', hours: '10:00 AM - 12:00 AM' },
                  { day: 'Sunday', hours: '11:00 AM - 11:00 PM' },
                  { day: 'Holiday Delivery', hours: '12:00 PM - 10:00 PM' },
                ].map((item, index) => (
                  <div key={index} className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
                    <span className="font-semibold text-gray-800">{item.day}</span>
                    <span className="text-[#5DADE2] font-bold">{item.hours}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
