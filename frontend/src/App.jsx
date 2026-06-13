import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Dashboard from './components/Dashboard';
import OrderForm from './components/OrderForm';
import api from './services/api';

import {
  Flame,
  Search,
  Star,
  Clock,
  Plus,
  Home,
  ShoppingCart,
  Package,
} from 'lucide-react';

const MENU = [
  {
    id: 1,
    name: 'Bacon Smash Burger',
    cat: 'Burger',
    price: 249,
    rating: '4.8',
    time: '15 min',
    veg: false,
    img: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd',
  },
  {
    id: 2,
    name: 'Avocado Garden Burger',
    cat: 'Burger',
    price: 199,
    rating: '4.6',
    time: '12 min',
    veg: true,
    img: 'https://images.unsplash.com/photo-1586190848861-99aa4a171e90',
  },
  {
    id: 3,
    name: 'Truffle Mushroom Pizza',
    cat: 'Pizza',
    price: 399,
    rating: '4.9',
    time: '18 min',
    veg: true,
    img: 'https://images.unsplash.com/photo-1513104890138-7c749659a591',
  },
  {
    id: 4,
    name: 'Spicy Calabrese Pizza',
    cat: 'Pizza',
    price: 429,
    rating: '4.7',
    time: '20 min',
    veg: false,
    img: 'https://images.unsplash.com/photo-1628840042765-356cda07504e',
  },
  {
    id: 5,
    name: 'Tokyo Shoyu Ramen',
    cat: 'Ramen',
    price: 349,
    rating: '4.9',
    time: '22 min',
    veg: false,
    img: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624',
  },
  {
    id: 6,
    name: 'Paneer Masala & Naan',
    cat: 'Indian',
    price: 299,
    rating: '4.8',
    time: '25 min',
    veg: true,
    img: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7',
  },
];

const CATEGORIES = ['All', 'Burger', 'Pizza', 'Ramen', 'Indian'];

export default function App() {
  const [refreshKey, setRefreshKey] = useState(0);

  const [selectedItem, setSelectedItem] = useState('');
  const [selectedAmount, setSelectedAmount] = useState('');

  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');

  const [tab, setTab] = useState('home');

  const [stats, setStats] = useState({
    active: 0,
  });

  /*
   * React 19 friendly stats loader
   */
  useEffect(() => {
    let mounted = true;

    const loadStats = async () => {
      try {
        const { data } = await api.get('/orders');

        if (mounted) {
          setStats({
            active: data.filter(
              order =>
                ![
                  'DELIVERED',
                  'PAYMENT_FAILED',
                  'CANCELLED',
                ].includes(order.status?.toUpperCase())
            ).length,
          });
        }
      } catch {
        // Optional: handle stats errors
      }
    };

    loadStats();

    const interval = setInterval(loadStats, 3000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  const onPlaced = () => {
    setRefreshKey(prev => prev + 1);

    setTab('orders');
  };

  const handleSelect = item => {
    setSelectedItem(item.name);

    setSelectedAmount(item.price.toString());

    setTab('cart');
  };

  const filteredMenu = MENU.filter(
    item =>
      (category === 'All' || item.cat === category) &&
      item.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      {/* HERO */}
      <section className="relative overflow-hidden px-6 pt-8 pb-10">
        <div className="absolute inset-0 bg-orange-500/5 blur-3xl" />

        <div className="relative max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-2xl bg-orange-500 flex items-center justify-center">
              <Flame className="w-6 h-6" />
            </div>

            <div>
              <h1 className="text-3xl font-black">
                GigaFood
              </h1>

              <p className="text-slate-400">
                Fresh food delivered fast
              </p>
            </div>
          </div>

          <div className="mt-8 relative max-w-xl">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />

            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search dishes..."
              className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-5 outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
        </div>
      </section>

      {/* CATEGORY */}
      <section className="px-6">
        <div className="max-w-7xl mx-auto flex gap-3 overflow-x-auto no-scrollbar pb-4">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-5 py-2 rounded-full font-medium transition ${
                category === cat
                  ? 'bg-orange-500 text-white'
                  : 'bg-white/5 text-slate-400 hover:bg-white/10'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* MENU */}
      <section className="px-6 pb-24">
        <div className="max-w-7xl mx-auto grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence>
            {filteredMenu.map(item => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="glass rounded-3xl overflow-hidden hover:-translate-y-1 transition"
              >
                <img
                  src={item.img}
                  alt={item.name}
                  className="w-full h-52 object-cover"
                />

                <div className="p-5">
                  <div className="flex justify-between">
                    <h3 className="font-bold text-lg">
                      {item.name}
                    </h3>

                    <span
                      className={`w-3 h-3 rounded-full mt-2 ${
                        item.veg
                          ? 'bg-emerald-500'
                          : 'bg-red-500'
                      }`}
                    />
                  </div>

                  <div className="flex gap-4 mt-3 text-sm text-slate-400">
                    <span className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                      {item.rating}
                    </span>

                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {item.time}
                    </span>
                  </div>

                  <div className="mt-5 flex justify-between items-center">
                    <span className="text-2xl font-black text-orange-400">
                      ₹{item.price}
                    </span>

                    <button
                      onClick={() => handleSelect(item)}
                      className="bg-orange-500 hover:bg-orange-600 rounded-xl px-4 py-3 flex items-center gap-2 font-semibold"
                    >
                      <Plus className="w-4 h-4" />
                      Add
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </section>

      {/* CART */}
      {(selectedItem || tab === 'cart') && (
        <div className="fixed bottom-24 right-6 z-50 hidden lg:block w-96">
          <OrderForm
            onOrderPlaced={onPlaced}
            item={selectedItem}
            setItem={setSelectedItem}
            amount={selectedAmount}
            setAmount={setSelectedAmount}
          />
        </div>
      )}

      {/* ORDERS */}
      <section className="px-6 pb-32">
        <div className="max-w-7xl mx-auto">
          <Dashboard key={refreshKey} />
        </div>
      </section>

      {/* MOBILE NAV */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 glass border-t border-white/10">
        <div className="grid grid-cols-3">
          <button
            onClick={() => setTab('home')}
            className="flex flex-col items-center py-3 text-sm"
          >
            <Home className="w-5 h-5" />
            Home
          </button>

          <button
            onClick={() => setTab('cart')}
            className="flex flex-col items-center py-3 text-sm"
          >
            <ShoppingCart className="w-5 h-5" />
            Cart
          </button>

          <button
            onClick={() => setTab('orders')}
            className="flex flex-col items-center py-3 text-sm relative"
          >
            <Package className="w-5 h-5" />
            Orders

            {stats.active > 0 && (
              <span className="absolute top-2 right-8 h-5 w-5 rounded-full bg-orange-500 text-xs flex items-center justify-center">
                {stats.active}
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
