import { useState, useEffect } from 'react';
import { User, MapPin, Heart, Award, Edit2, Save } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Dish, Address } from '../types';

export default function ProfilePage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [favorites, setFavorites] = useState<Dish[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editedProfile, setEditedProfile] = useState({
    full_name: '',
    phone: '',
  });

  useEffect(() => {
    if (user) {
      loadProfile();
      loadFavorites();
      loadAddresses();
    }
  }, [user]);

  const loadProfile = async () => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user?.id)
      .maybeSingle();

    if (data) {
      setProfile(data);
      setEditedProfile({
        full_name: data.full_name || '',
        phone: data.phone || '',
      });
    }
  };

  const loadFavorites = async () => {
    const { data } = await supabase
      .from('favorites')
      .select('dish:dishes(*)')
      .eq('user_id', user?.id);

    if (data) {
      setFavorites(data.map((f: any) => f.dish));
    }
  };

  const loadAddresses = async () => {
    const { data } = await supabase
      .from('addresses')
      .select('*')
      .eq('user_id', user?.id);

    if (data) {
      setAddresses(data);
    }
  };

  const saveProfile = async () => {
    await supabase
      .from('profiles')
      .update(editedProfile)
      .eq('id', user?.id);

    await loadProfile();
    setIsEditing(false);
  };

  const removeFavorite = async (dishId: string) => {
    await supabase
      .from('favorites')
      .delete()
      .eq('user_id', user?.id)
      .eq('dish_id', dishId);

    await loadFavorites();
  };

  const deleteAddress = async (addressId: string) => {
    await supabase.from('addresses').delete().eq('id', addressId);
    await loadAddresses();
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-24">
              <div className="text-center mb-6">
                <div className="w-24 h-24 bg-gradient-to-br from-[#27AE60] to-[#229954] rounded-full mx-auto mb-4 flex items-center justify-center text-white text-3xl font-bold">
                  {profile?.full_name?.charAt(0) || user?.email?.charAt(0).toUpperCase()}
                </div>
                {isEditing ? (
                  <input
                    type="text"
                    value={editedProfile.full_name}
                    onChange={(e) =>
                      setEditedProfile({ ...editedProfile, full_name: e.target.value })
                    }
                    className="text-xl font-bold text-gray-800 mb-1 w-full text-center px-2 py-1 border border-gray-300 rounded"
                  />
                ) : (
                  <h2 className="text-2xl font-bold text-gray-800 mb-1">
                    {profile?.full_name || 'User'}
                  </h2>
                )}
                <p className="text-gray-600">{user?.email}</p>
              </div>

              {isEditing ? (
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={editedProfile.phone}
                    onChange={(e) =>
                      setEditedProfile({ ...editedProfile, phone: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#27AE60]"
                    placeholder="Enter phone number"
                  />
                </div>
              ) : (
                profile?.phone && (
                  <p className="text-center text-gray-600 mb-6">{profile.phone}</p>
                )
              )}

              {isEditing ? (
                <div className="flex space-x-2">
                  <button
                    onClick={saveProfile}
                    className="flex-1 bg-[#27AE60] text-white py-2 rounded-lg hover:bg-[#229954] transition-colors flex items-center justify-center space-x-2"
                  >
                    <Save size={18} />
                    <span>Save</span>
                  </button>
                  <button
                    onClick={() => {
                      setIsEditing(false);
                      setEditedProfile({
                        full_name: profile?.full_name || '',
                        phone: profile?.phone || '',
                      });
                    }}
                    className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setIsEditing(true)}
                  className="w-full bg-[#27AE60] text-white py-2 rounded-lg hover:bg-[#229954] transition-colors flex items-center justify-center space-x-2"
                >
                  <Edit2 size={18} />
                  <span>Edit Profile</span>
                </button>
              )}

              <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t">
                <div className="text-center">
                  <div className="flex items-center justify-center mb-2">
                    <Award className="text-[#27AE60]" size={24} />
                  </div>
                  <p className="text-2xl font-bold text-gray-800">{profile?.loyalty_points || 0}</p>
                  <p className="text-sm text-gray-600">Loyalty Points</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center mb-2">
                    <User className="text-[#5DADE2]" size={24} />
                  </div>
                  <p className="text-2xl font-bold text-gray-800">{profile?.total_orders || 0}</p>
                  <p className="text-sm text-gray-600">Total Orders</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center space-x-3 mb-6">
                <Heart className="text-[#27AE60]" size={24} />
                <h2 className="text-2xl font-bold text-gray-800">Favorite Dishes</h2>
              </div>

              {favorites.length === 0 ? (
                <p className="text-gray-600 text-center py-8">
                  No favorite dishes yet. Start exploring our menu!
                </p>
              ) : (
                <div className="grid md:grid-cols-2 gap-4">
                  {favorites.map((dish) => (
                    <div
                      key={dish.id}
                      className="border rounded-xl overflow-hidden hover:shadow-lg transition-shadow"
                    >
                      <div className="relative h-32">
                        <img
                          src={dish.image_url}
                          alt={dish.name}
                          className="w-full h-full object-cover"
                        />
                        <button
                          onClick={() => removeFavorite(dish.id)}
                          className="absolute top-2 right-2 bg-white p-2 rounded-full shadow-lg hover:bg-gray-100 transition-colors"
                        >
                          <Heart size={16} className="text-red-500 fill-red-500" />
                        </button>
                      </div>
                      <div className="p-4">
                        <h3 className="font-semibold text-gray-800 mb-1">{dish.name}</h3>
                        <div className="flex justify-between items-center">
                          <span className="text-lg font-bold text-[#27AE60]">
                            ${dish.price.toFixed(2)}
                          </span>
                          <button className="text-sm bg-[#27AE60] text-white px-3 py-1 rounded-lg hover:bg-[#229954] transition-colors">
                            Order Again
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center space-x-3 mb-6">
                <MapPin className="text-[#27AE60]" size={24} />
                <h2 className="text-2xl font-bold text-gray-800">Saved Addresses</h2>
              </div>

              {addresses.length === 0 ? (
                <p className="text-gray-600 text-center py-8">
                  No saved addresses yet. Add one during checkout!
                </p>
              ) : (
                <div className="space-y-4">
                  {addresses.map((address) => (
                    <div
                      key={address.id}
                      className="border rounded-xl p-4 flex justify-between items-start hover:border-[#27AE60] transition-colors"
                    >
                      <div>
                        <div className="flex items-center space-x-2 mb-2">
                          <h3 className="font-semibold text-gray-800">{address.label}</h3>
                          {address.is_default && (
                            <span className="text-xs bg-[#27AE60] text-white px-2 py-1 rounded">
                              Default
                            </span>
                          )}
                        </div>
                        <p className="text-gray-600 text-sm">
                          {address.street_address}
                          <br />
                          {address.city}, {address.state} {address.zip_code}
                        </p>
                      </div>
                      <button
                        onClick={() => deleteAddress(address.id)}
                        className="text-red-500 hover:text-red-700 text-sm"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
