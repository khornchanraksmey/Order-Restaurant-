import { Phone, Mail, MapPin, Clock, Send } from 'lucide-react';
import { useState } from 'react';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setFormData({ name: '', email: '', subject: '', message: '' });
      setSubmitted(false);
    }, 3000);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <section className="bg-gradient-to-br from-[#27AE60] to-[#229954] text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center animate-fadeIn">
          <h1 className="text-5xl md:text-6xl font-bold mb-6">Contact Us</h1>
          <p className="text-xl text-white/90">We'd love to hear from you. Get in touch with our team.</p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-3 gap-8 mb-16">
            <div className="bg-gray-50 p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all animate-fadeIn">
              <div className="flex items-center space-x-4 mb-4">
                <div className="bg-[#27AE60] text-white p-4 rounded-xl">
                  <Phone size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-800">Phone</h3>
                  <p className="text-gray-600">Call us anytime</p>
                </div>
              </div>
              <p className="text-2xl font-bold text-[#27AE60] mb-2">(+885) 96 666 225</p>
              <p className="text-gray-600">Available 24/7 for your inquiries</p>
            </div>

            <div
              className="bg-gray-50 p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all animate-fadeIn"
              style={{ animationDelay: '0.1s' }}
            >
              <div className="flex items-center space-x-4 mb-4">
                <div className="bg-[#5DADE2] text-white p-4 rounded-xl">
                  <Mail size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-800">Email</h3>
                  <p className="text-gray-600">Send us a message</p>
                </div>
              </div>
              <p className="text-xl font-bold text-[#27AE60] mb-2">1995.Atmosphére.Bistrot@gmail.com</p>
              <p className="text-gray-600">We'll respond within 24 hours</p>
            </div>

            <div
              className="bg-gray-50 p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all animate-fadeIn"
              style={{ animationDelay: '0.2s' }}
            >
              <div className="flex items-center space-x-4 mb-4">
                <div className="bg-orange-500 text-white p-4 rounded-xl">
                  <MapPin size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-800">Location</h3>
                  <p className="text-gray-600">Visit us</p>
                </div>
              </div>
              <p className="text-lg font-bold text-gray-800 mb-1">Phnom Penh, Cambodia</p>
              <p className="text-gray-600">1995 Atmosphére Bistrot</p>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-12">
            <div className="animate-slideUp">
              <h2 className="text-3xl font-bold text-gray-800 mb-8">Business Hours</h2>
              <div className="space-y-6">
                {[
                  { day: 'Monday - Friday', hours: '10:00 AM - 11:00 PM' },
                  { day: 'Saturday', hours: '10:00 AM - 12:00 AM' },
                  { day: 'Sunday', hours: '11:00 AM - 11:00 PM' },
                  { day: 'Holidays', hours: '12:00 PM - 10:00 PM' },
                ].map((schedule, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Clock className="text-[#27AE60]" size={20} />
                      <span className="font-semibold text-gray-800">{schedule.day}</span>
                    </div>
                    <span className="text-[#27AE60] font-bold">{schedule.hours}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="animate-slideUp" style={{ animationDelay: '0.1s' }}>
              <h2 className="text-3xl font-bold text-gray-800 mb-8">Send us a Message</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#27AE60] focus:border-transparent"
                    placeholder="Your name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#27AE60] focus:border-transparent"
                    placeholder="your@email.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Subject
                  </label>
                  <input
                    type="text"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#27AE60] focus:border-transparent"
                    placeholder="How can we help?"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Message
                  </label>
                  <textarea
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    required
                    rows={5}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#27AE60] focus:border-transparent"
                    placeholder="Your message..."
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#27AE60] text-white py-3 rounded-lg font-semibold hover:bg-[#229954] transition-colors flex items-center justify-center space-x-2 transform hover:scale-105"
                >
                  <Send size={18} />
                  <span>{submitted ? 'Message Sent!' : 'Send Message'}</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-12">Find Us on the Map</h2>
          <div className="rounded-2xl overflow-hidden shadow-lg h-96">
            <iframe
              src="https://maps.app.goo.gl/TvJLivJQ4wmpdDjk6"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen={false}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            ></iframe>
          </div>
        </div>
      </section>
    </div>
  );
}
