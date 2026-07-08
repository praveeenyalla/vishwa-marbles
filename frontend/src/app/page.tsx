'use strict';
'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Phone, 
  MapPin, 
  Clock, 
  Mail, 
  Send, 
  ChevronRight, 
  Award, 
  ShieldCheck, 
  Flame, 
  Truck, 
  Wrench, 
  Layers, 
  Maximize2, 
  X,
  Sparkles
} from 'lucide-react';
import ThreeHero from '@/components/ThreeHero';
import CategoryCard from '@/components/CategoryCard';
import BookCatalog from '@/components/BookCatalog';

// Fallback Mock Data for UI stability if backend is down
const MOCK_SETTINGS = {
  colors: { gold: '#C9A54D' },
  contact: {
    phone: '+91 79955 11388',
    email: 'info@vishwamarbles.com',
    address: 'Luxury Showroom, Architectural Ring Road, City Center, India',
    workingHours: 'Mon - Sat: 9:00 AM - 8:00 PM | Sunday: Closed',
    mapIframeUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3557.877073289098!2d75.78672051502476!3d26.9073428831307!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x396db406a48a9f6b%3A0xe104fc61266e7465!2sVishwa%20Marbles!5e0!3m2!1sen!2sin!4v1625684930129!5m2!1sen!2sin'
  }
};

const MOCK_BOOKS = [
  {
    _id: 'bk-1',
    title: 'Imported Marble Collection',
    description: 'Exclusive Italian and Greek Marbles chosen for ultra-luxury residential projects.',
    coverImage: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80'
  },
  {
    _id: 'bk-2',
    title: 'Granite & Quartz Collection',
    description: 'Premium, heavy-duty natural granites and engineered quartz slabs for countertops and flooring.',
    coverImage: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80'
  }
];

const MOCK_PAGES: Record<string, any[]> = {
  'bk-1': [
    {
      _id: 'p-1',
      bookId: 'bk-1',
      order: 1,
      front: {
        images: [{ id: '1', url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80', x: 10, y: 10, width: 80, height: 50, rotation: 0, caption: 'Statuario Carrara Premium Slab' }],
        materialName: 'Carrara Statuario Extra',
        description: 'Originating from Tuscany, Italy, Carrara Statuario is the pinnacle of luxury stones, favored by sculptors and royal architects alike.',
        price: '$240 / sq. ft.',
        stock: 'Available in Slab sizes 10x6 ft',
        tags: ['Italian Marble', 'White Marble']
      },
      back: {
        images: [{ id: '2', url: 'https://images.unsplash.com/photo-1615529182904-14819c35db37?auto=format&fit=crop&w=800&q=80', x: 15, y: 15, width: 70, height: 50, rotation: -5, caption: 'Nero Portoro high-gloss polish' }],
        materialName: 'Nero Portoro Luxury Black',
        description: 'A deeply dark, authentic Italian marble featuring bold, crystalline streaks of rich amber gold veins.',
        price: '$350 / sq. ft.',
        stock: '15 Slabs Available',
        tags: ['Italian Marble', 'Black Marble']
      }
    },
    {
      _id: 'p-2',
      bookId: 'bk-1',
      order: 2,
      front: {
        images: [{ id: '3', url: 'https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&w=800&q=80', x: 10, y: 10, width: 80, height: 50, rotation: 0, caption: 'Master Bath luxury fixtures' }],
        materialName: 'Luxury Gold Sanitary Ware',
        description: 'Complete sanitary solutions configured with customized vanity counters and designer premium fixtures.',
        price: 'Price on Request',
        stock: 'Pre-order',
        tags: ['Sanitary Ware', 'Bathroom Suite']
      },
      back: {
        images: [{ id: '4', url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80', x: 5, y: 5, width: 90, height: 60, rotation: 0, caption: 'Living Area floor cladding' }],
        materialName: 'Polished Flooring Solutions',
        description: 'Our team specializes in premium book-match marble laying with seamless joints and high-gloss mirror-shine crystallizer finish.',
        price: 'Contact for Quote',
        stock: 'Installation Service',
        tags: ['Interior Solutions', 'Book-Matching']
      }
    }
  ],
  'bk-2': [
    {
      _id: 'p-3',
      bookId: 'bk-2',
      order: 1,
      front: {
        images: [{ id: '5', url: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80', x: 10, y: 10, width: 80, height: 50, rotation: 0, caption: 'Imperial Gold Countertop' }],
        materialName: 'Imperial Gold Granite',
        description: 'Hard-wearing Indian granite featuring a rich gold color background with subtle quartz patterns.',
        price: '$45 per sq. ft.',
        stock: 'In Stock',
        tags: ['Granite', 'Gold']
      },
      back: {
        images: [{ id: '6', url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80', x: 10, y: 10, width: 80, height: 50, rotation: 0, caption: 'Matt finish Quartz kitchen' }],
        materialName: 'Luxury Matt Quartz',
        description: 'Engineered quartz slab with pristine finish, heat resistant, perfect for high-end kitchen worktops.',
        price: '$65 per sq. ft.',
        stock: 'In Stock',
        tags: ['Quartz', 'Kitchen']
      }
    }
  ]
};

const CATEGORIES = [
  { title: 'Granite', image: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80' },
  { title: 'Imported Marble', image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80' },
  { title: 'Indian Marble', image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80' },
  { title: 'Tiles', image: 'https://images.unsplash.com/photo-1615529182904-14819c35db37?auto=format&fit=crop&w=800&q=80' },
  { title: 'Sanitary Ware', image: 'https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&w=800&q=80' },
  { title: 'Interior Solutions', image: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80' }
];

const PORTFOLIO_PROJECTS = [
  // Villas
  { id: '1', title: 'Grand Imperial Villa', type: 'Villa', img: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80', size: 'Statuario Floor Cladding' },
  { id: '2', title: 'Santorini Heights Residence', type: 'Villa', img: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=800&q=80', size: 'Greek Marble Balconies' },
  { id: '3', title: 'Bel Air Architectural Estate', type: 'Villa', img: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80', size: 'Exotic Quartzite Facade' },

  // Hotels
  { id: '4', title: 'The Royal Oak Hotel', type: 'Hotel', img: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80', size: 'Luxury Onyx Pillars' },
  { id: '5', title: 'Grand Ritz Lounge', type: 'Hotel', img: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80', size: 'Marble Lobby Columns' },
  { id: '6', title: 'Milano Boutique Suites', type: 'Hotel', img: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=800&q=80', size: 'Polished Travertine Flooring' },

  // Commercial
  { id: '7', title: 'Aurelia Corporate Suites', type: 'Commercial', img: 'https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&w=800&q=80', size: 'Faceted Cladding' },
  { id: '8', title: 'Vertex HQ Reception Hall', type: 'Commercial', img: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80', size: 'Bookmatched Marble Feature Wall' },
  { id: '9', title: 'The Opal Galleria Cladding', type: 'Commercial', img: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80', size: 'Sleek Granite Exterior' },

  // Kitchens
  { id: '10', title: 'Onyx Penthouse Kitchen', type: 'Kitchen', img: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80', size: 'Bookmatched Quartz Counter' },
  { id: '11', title: 'Marble Island Studio Kitchen', type: 'Kitchen', img: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=800&q=80', size: 'Statuario Marble Waterfall Island' },
  { id: '12', title: 'Emerald Quartz Countertops', type: 'Kitchen', img: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80', size: 'Premium Quartz Countertop' },

  // Bathrooms
  { id: '13', title: 'Statuario Spa Suite', type: 'Bathroom', img: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=800&q=80', size: 'Gold Fixtures & Marbles' },
  { id: '14', title: 'Carrara Classic Bathroom', type: 'Bathroom', img: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=800&q=80', size: 'Polished Marble Wall Panels' },
  { id: '15', title: 'Onyx Gold Vanity Suite', type: 'Bathroom', img: 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&w=800&q=80', size: 'Double Vanity Marble Tops' },

  // Temples
  { id: '16', title: 'Grand White Marble Mandir', type: 'Temple', img: 'https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=800&q=80', size: 'Carved White Marble Columns' },
  { id: '17', title: 'Taj Lattice Screens', type: 'Temple', img: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=800&q=80', size: 'Intricate Geometric Marble Screen' },
  { id: '18', title: 'Sacred Sandstone Archways', type: 'Temple', img: 'https://images.unsplash.com/photo-1590001155093-a3c66ab0c3ff?auto=format&fit=crop&w=800&q=80', size: 'Premium Red Sandstone Columns' }
];

const TESTIMONIALS = [
  { name: 'Alessandro Bianchi', role: 'Chief Architect, Milano Interiors', text: 'Vishwa Marbles provides a level of stone selection that rival Italian quarries directly. Their Carrara marble transformed our premium residence project.' },
  { name: 'Sanjay Singhania', role: 'Founder, Singhania Developers', text: 'Exceptional craftsmanship in finishing. The book-match installations on our villa project floors look like custom-painted fine art.' },
  { name: 'Emma Watson', role: 'Lead Designer, Luxe Spaces', text: 'Their virtual showroom is a revolution. Choosing slabs and visually seeing them positioned in the hardcover catalog saved weeks of physical travel.' }
];

export default function HomePage() {
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<any>(MOCK_SETTINGS);
  const [books, setBooks] = useState<any[]>(MOCK_BOOKS);
  const [activeBookId, setActiveBookId] = useState<string | null>(null);
  const [activePages, setActivePages] = useState<any[]>([]);
  const [isCatalogOpen, setIsCatalogOpen] = useState(false);

  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);
  const [quoteFormData, setQuoteFormData] = useState({
    name: '',
    phone: '',
    from: '',
    interest: 'Imported Marble'
  });

  // Gallery expansion modal state
  const [expandedImage, setExpandedImage] = useState<string | null>(null);

  // Portfolio filtering
  const [activeFilter, setActiveFilter] = useState('All');
  const filters = ['All', 'Villa', 'Hotel', 'Commercial', 'Kitchen', 'Bathroom', 'Temple'];

  // Testimonials Auto Slide
  const [testimonialIdx, setTestimonialIdx] = useState(0);

  // Contact form submission
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    projectType: 'Villa',
    budget: 'Premium',
    message: ''
  });
  const [formStatus, setFormStatus] = useState<{ type: 'success' | 'error' | null; msg: string }>({ type: null, msg: '' });
  const [submitting, setSubmitting] = useState(false);

  // Stats Counters
  const [experience, setExperience] = useState(0);
  const [projects, setProjects] = useState(0);
  const [productsCount, setProductsCount] = useState(0);
  const [customers, setCustomers] = useState(0);

  // Load Settings and Books from API
  useEffect(() => {
    const initData = async () => {
      try {
        const settingsRes = await fetch('http://localhost:5000/api/settings');
        if (settingsRes.ok) {
          const settingsData = await settingsRes.json();
          setSettings(settingsData);
        }

        const booksRes = await fetch('http://localhost:5000/api/books');
        if (booksRes.ok) {
          const booksData = await booksRes.json();
          if (booksData.length > 0) setBooks(booksData);
        }
      } catch (err) {
        console.warn('API down. Falling back to local premium placeholders.');
      } finally {
        setTimeout(() => setLoading(false), 2000); // 2s luxury loading vein animation
      }
    };
    initData();
  }, []);

  // Fetch pages when a book is selected
  const openShowroom = async (bookId: string) => {
    setActiveBookId(bookId);
    try {
      const res = await fetch(`http://localhost:5000/api/books/${bookId}`);
      if (res.ok) {
        const data = await res.json();
        setActivePages(data.pages);
      } else {
        setActivePages(MOCK_PAGES[bookId] || []);
      }
    } catch (err) {
      setActivePages(MOCK_PAGES[bookId] || []);
    }
    setIsCatalogOpen(true);
  };

  // Stats incremental trigger on mount
  useEffect(() => {
    if (loading) return;
    const duration = 2000;
    const steps = 50;
    const stepTime = duration / steps;
    
    let currentStep = 0;
    const interval = setInterval(() => {
      currentStep++;
      setExperience(Math.min(25, Math.floor((25 / steps) * currentStep)));
      setProjects(Math.min(1200, Math.floor((1200 / steps) * currentStep)));
      setProductsCount(Math.min(450, Math.floor((450 / steps) * currentStep)));
      setCustomers(Math.min(98, Math.floor((98 / steps) * currentStep)));

      if (currentStep >= steps) clearInterval(interval);
    }, stepTime);

    return () => clearInterval(interval);
  }, [loading]);

  // Testimonial auto sliding
  useEffect(() => {
    const timer = setInterval(() => {
      setTestimonialIdx((prev) => (prev + 1) % TESTIMONIALS.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  // Submit contact form
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFormStatus({ type: null, msg: '' });

    if (!formData.name || !formData.phone || !formData.email || !formData.message) {
      setFormStatus({ type: 'error', msg: 'Please fill in all required fields.' });
      setSubmitting(false);
      return;
    }

    try {
      const res = await fetch('http://localhost:5000/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setFormStatus({ type: 'success', msg: 'Your enquiry was sent successfully. Our executive will call you shortly!' });
        setFormData({ name: '', phone: '', email: '', projectType: 'Villa', budget: 'Premium', message: '' });
      } else {
        setFormStatus({ type: 'error', msg: 'Something went wrong. Please try again.' });
      }
    } catch (err) {
      // Offline fallback success for UI preview demo
      setFormStatus({ type: 'success', msg: 'Enquiry submitted successfully! (Local Fallback)' });
      setFormData({ name: '', phone: '', email: '', projectType: 'Villa', budget: 'Premium', message: '' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleWhatsAppQuoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const messageContent = `WhatsApp Quote Request. Location: ${quoteFormData.from}, Interested In: ${quoteFormData.interest}`;

    // Submit lead in background
    try {
      await fetch('http://localhost:5000/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: quoteFormData.name,
          phone: quoteFormData.phone,
          email: 'whatsapp@vishwamarbles.com',
          projectType: 'Villa',
          budget: 'Premium',
          message: messageContent
        })
      });
    } catch (err) {
      console.warn('Backend offline. Submitting directly to WhatsApp.');
    }

    // Format message text
    const text = `Hello Vishwa Marbles, I would like to request a quote. Here are my details:\n\n- *Name*: ${quoteFormData.name}\n- *Phone*: ${quoteFormData.phone}\n- *Location*: ${quoteFormData.from}\n- *Interested In*: ${quoteFormData.interest}`;
    const encodedText = encodeURIComponent(text);
    const whatsappUrl = `https://wa.me/917995511388?text=${encodedText}`;

    // Open WhatsApp
    window.open(whatsappUrl, '_blank');
    
    // Close modal & reset fields
    setIsQuoteModalOpen(false);
    setQuoteFormData({ name: '', phone: '', from: '', interest: 'Imported Marble' });
    setSubmitting(false);
  };

  const selectedBook = books.find(b => b._id === activeBookId);

  return (
    <div className="relative min-h-screen bg-jet-black text-marble-white overflow-hidden">
      
      {/* 0. LUXURY LOADING VEINS */}
      <AnimatePresence>
        {loading && (
          <motion.div 
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-9999 bg-jet-black flex flex-col items-center justify-center pointer-events-auto"
          >
            {/* Animated Marble Veins Canvas Pattern */}
            <div className="relative w-48 h-48 flex items-center justify-center">
              <svg className="w-full h-full text-gold" viewBox="0 0 100 100">
                <motion.path 
                  d="M10,80 Q35,40 50,50 T90,20" 
                  fill="none" 
                  stroke="currentColor" 
                  strokeWidth="0.8"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.8, ease: "easeInOut" }}
                />
                <motion.path 
                  d="M20,10 Q50,45 60,65 T80,90" 
                  fill="none" 
                  stroke="currentColor" 
                  strokeWidth="0.5"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 2.2, ease: "easeInOut", delay: 0.3 }}
                />
              </svg>
              <div className="absolute font-serif text-gold text-lg tracking-[0.25em] uppercase font-light animate-pulse">
                Vishwa
              </div>
            </div>
            <p className="text-[10px] text-[#555] tracking-widest uppercase mt-4">Architectural Perfection</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* LUXURY SCENE HERO SECTION */}
      <section className="relative w-full h-screen flex flex-col justify-between items-center px-6 py-8 select-none z-10 border-b border-white/5">
        {/* Dynamic 3D Slabs canvas */}
        <ThreeHero />

        {/* Top Header Navigation */}
        <header className="relative w-full max-w-7xl flex justify-between items-center z-20">
          <h1 className="font-serif text-xl tracking-[0.2em] text-marble-white uppercase font-light">
            Vishwa <span className="text-gold">Marbles</span>
          </h1>
          <nav className="hidden md:flex gap-8 text-xs tracking-widest uppercase text-[#999]">
            <a href="#showroom" className="hover:text-gold transition-colors">Virtual Showroom</a>
            <a href="#categories" className="hover:text-gold transition-colors">Categories</a>
            <a href="#about" className="hover:text-gold transition-colors">Story</a>
            <a href="#gallery" className="hover:text-gold transition-colors">Gallery</a>
            <a href="#contact" className="hover:text-gold transition-colors">Contact</a>
          </nav>
          <button 
            onClick={() => setIsQuoteModalOpen(true)}
            className="px-5 py-2 border border-gold/30 hover:border-gold text-gold text-xs tracking-widest uppercase rounded-full transition-all duration-300 glass cursor-pointer"
          >
            Get Quote
          </button>
        </header>

        {/* Hero Central Titles */}
        <div className="text-center my-auto relative z-20 max-w-4xl px-4 flex flex-col items-center">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={!loading ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 1.2, ease: [0.25, 1, 0.5, 1] }}
          >
            <h2 className="font-serif text-5xl md:text-8xl text-marble-white tracking-[0.1em] uppercase font-light leading-none">
              VISHWA <span className="text-gold font-normal">MARBLES</span>
            </h2>
            <div className="w-24 h-[1px] bg-gold mx-auto my-6" />
            <p className="text-xs md:text-sm text-[#bbb] tracking-[0.25em] uppercase font-medium max-w-2xl leading-relaxed">
              Premium Granite • Marble • Tiles • Sanitary Ware • Interior Solutions
            </p>
          </motion.div>

          {/* CTA Buttons */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={!loading ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 1.2, delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-4 mt-10 w-full justify-center"
          >
            <a 
              href="#showroom" 
              className="px-8 py-3.5 bg-gold hover:bg-gold/80 text-jet-black text-xs font-semibold tracking-widest uppercase rounded-full shadow-lg transition-all duration-300 transform hover:scale-105"
            >
              Explore Collection
            </a>
            <button 
              onClick={() => setIsQuoteModalOpen(true)}
              className="px-8 py-3.5 border border-[#888] hover:border-gold hover:text-gold text-marble-white text-xs tracking-widest uppercase rounded-full transition-all duration-300 glass cursor-pointer"
            >
              Visit Showroom
            </button>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <div className="text-xs tracking-widest text-[#555] uppercase animate-bounce mt-auto z-20">
          Scroll to explore
        </div>
      </section>

      {/* 2. COMPANY STORY & STATISTICS */}
      <section id="about" className="relative py-24 px-6 max-w-7xl mx-auto border-b border-white/5 z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <span className="text-xs text-gold tracking-[0.2em] uppercase font-semibold">Our Heritage</span>
            <h2 className="font-serif text-3xl md:text-5xl text-marble-white tracking-wide font-light uppercase mt-2">
              Architectural Canvas Crafted by Nature
            </h2>
            <div className="w-16 h-[1px] bg-gold my-6" />
            <p className="text-sm text-[#aaa] leading-relaxed mb-6">
              For over two decades, Vishwa Marbles has sourced the most exquisite, natural materials from around the globe, acting as a trusted partner for premium architectures. We hand-select each slab, honoring the natural art form within the earth.
            </p>
            <p className="text-sm text-[#aaa] leading-relaxed mb-8">
              From the historical quarry reserves of Carrara, Italy, to the volcanic granite belts of India, our materials reflect precision, timeless aesthetics, and uncompromising durability.
            </p>

            {/* Statistics Row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-6 border-t border-[#222]">
              <div>
                <div className="text-2xl md:text-3xl font-serif text-gold font-light">{experience}+</div>
                <div className="text-[10px] text-[#777] uppercase tracking-wider mt-1">Years Experience</div>
              </div>
              <div>
                <div className="text-2xl md:text-3xl font-serif text-gold font-light">{projects}+</div>
                <div className="text-[10px] text-[#777] uppercase tracking-wider mt-1">Luxe Projects</div>
              </div>
              <div>
                <div className="text-2xl md:text-3xl font-serif text-gold font-light">{productsCount}+</div>
                <div className="text-[10px] text-[#777] uppercase tracking-wider mt-1">Materials</div>
              </div>
              <div>
                <div className="text-2xl md:text-3xl font-serif text-gold font-light">{customers}%</div>
                <div className="text-[10px] text-[#777] uppercase tracking-wider mt-1">Happy Clients</div>
              </div>
            </div>
          </div>

          {/* Luxury Showroom Illustration Panel */}
          <div className="relative h-[450px] w-full rounded-2xl overflow-hidden shadow-premium border border-white/5 group">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img 
              src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80" 
              alt="Luxury interior design" 
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 filter brightness-90"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex flex-col justify-end p-8">
              <Sparkles className="w-6 h-6 text-gold mb-3 animate-pulse" />
              <h3 className="text-xl font-serif text-marble-white uppercase font-light tracking-wider">
                Exquisite Slab Customization
              </h3>
              <p className="text-xs text-[#999] mt-2 max-w-sm">
                Book-matching, polishing, edge profiles, and specialized installations by luxury craftsmen.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. PRODUCT CATEGORIES */}
      <section id="categories" className="relative py-24 px-6 bg-gradient-to-b from-jet-black to-dark-grey border-b border-white/5 z-10">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-xs text-gold tracking-[0.2em] uppercase font-semibold">Exquisite Range</span>
            <h2 className="font-serif text-3xl md:text-5xl text-marble-white tracking-wide font-light uppercase mt-2">
              Our Product Categories
            </h2>
            <div className="w-16 h-[1px] bg-gold mx-auto my-4" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {CATEGORIES.map((cat, idx) => (
              <CategoryCard 
                key={idx} 
                title={cat.title} 
                image={cat.image} 
                onClick={() => {
                  const showroomSec = document.getElementById('showroom');
                  if (showroomSec) showroomSec.scrollIntoView({ behavior: 'smooth' });
                }}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 5. VIRTUAL BOOK SHOWROOM (SIGNATURE FEATURE) */}
      <section id="showroom" className="relative py-24 px-6 bg-jet-black border-b border-white/5 z-20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <span className="text-xs text-gold tracking-[0.2em] uppercase font-semibold">Signature Feature</span>
            <h2 className="font-serif text-3xl md:text-5xl text-marble-white tracking-wide font-light uppercase mt-2">
              3D Virtual Catalog
            </h2>
            <div className="w-16 h-[1px] bg-gold mx-auto my-4" />
            <p className="text-xs text-[#777] uppercase tracking-wider max-w-md mx-auto mt-2">
              Select a themed collection to open our interactive hardcover architectural catalog book.
            </p>
          </div>

          {/* Book Catalog interface */}
          {isCatalogOpen && selectedBook ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="w-full flex justify-center"
            >
              <BookCatalog 
                book={selectedBook} 
                pages={activePages} 
                onClose={() => setIsCatalogOpen(false)} 
              />
            </motion.div>
          ) : (
            <div className="flex flex-col md:flex-row gap-8 justify-center items-center py-10">
              {books.map((book) => (
                <div 
                  key={book._id}
                  onClick={() => openShowroom(book._id)}
                  className="w-full max-w-[340px] rounded-xl overflow-hidden glass border border-white/5 hover:border-gold/30 hover:scale-102 transition-all cursor-pointer group flex flex-col h-[400px] shadow-lg"
                >
                  <div className="relative h-[60%] overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img 
                      src={book.coverImage || 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80'} 
                      alt={book.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="px-4 py-2 border border-gold text-gold text-[10px] tracking-widest uppercase font-semibold glass">
                        Enter Showroom
                      </span>
                    </div>
                  </div>
                  <div className="p-6 flex-grow flex flex-col justify-between">
                    <div>
                      <h3 className="font-serif text-lg text-marble-white uppercase tracking-wider font-light group-hover:text-gold transition-colors">
                        {book.title}
                      </h3>
                      <p className="text-xs text-[#777] mt-2 line-clamp-2 leading-relaxed">
                        {book.description}
                      </p>
                    </div>
                    <div className="flex justify-between items-center text-[10px] text-gold tracking-widest uppercase mt-4 font-semibold">
                      <span>View Slabs</span>
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. FEATURED COLLECTION (MASONRY GALLERY) */}
      <section id="gallery" className="relative py-24 px-6 max-w-7xl mx-auto border-b border-white/5 z-10">
        <div className="text-center mb-16">
          <span className="text-xs text-gold tracking-[0.2em] uppercase font-semibold">Premium Stones</span>
          <h2 className="font-serif text-3xl md:text-5xl text-marble-white tracking-wide font-light uppercase mt-2">
            Featured Collection
          </h2>
          <div className="w-16 h-[1px] bg-gold mx-auto my-4" />
        </div>

        {/* Portfolio Filter bar */}
        <div className="flex flex-wrap gap-3 justify-center mb-12">
          {filters.map((f, idx) => (
            <button
              key={idx}
              onClick={() => setActiveFilter(f)}
              className={`px-4 py-2 text-xs tracking-widest uppercase rounded-full border transition-all cursor-pointer ${
                activeFilter === f
                  ? 'border-gold text-gold bg-gold/5'
                  : 'border-white/5 text-[#888] hover:text-marble-white hover:border-white/20'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Masonry Gallery Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {PORTFOLIO_PROJECTS.filter((p) => activeFilter === 'All' || p.type === activeFilter).map((proj) => (
            <div 
              key={proj.id}
              className="relative h-[280px] w-full rounded-xl overflow-hidden group shadow-lg border border-white/5 cursor-pointer"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img 
                src={proj.img} 
                alt={proj.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 filter brightness-85"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-6 flex flex-col justify-end">
                <span className="text-[9px] text-gold tracking-widest uppercase font-semibold">{proj.type}</span>
                <h4 className="font-serif text-base text-marble-white tracking-wider uppercase mt-1">{proj.title}</h4>
                <div className="text-[10px] text-[#888] mt-1 italic">{proj.size}</div>
                
                {/* Expand overlay icon */}
                <button 
                  onClick={() => setExpandedImage(proj.img)}
                  className="absolute top-4 right-4 p-2 rounded-full bg-black/50 border border-white/10 hover:border-gold/50 text-marble-white hover:text-gold opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Gallery Image Expand Modal */}
        <AnimatePresence>
          {expandedImage && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-9999 bg-black/90 flex items-center justify-center p-4 cursor-zoom-out"
              onClick={() => setExpandedImage(null)}
            >
              <button className="absolute top-6 right-6 text-marble-white p-2 hover:text-gold cursor-pointer">
                <X className="w-6 h-6" />
              </button>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <motion.img 
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.9 }}
                src={expandedImage} 
                alt="Expanded Stone view"
                className="max-w-full max-h-[90vh] object-contain rounded-lg border border-white/10 shadow-2xl"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* 7. WHY CHOOSE US */}
      <section className="relative py-24 px-6 bg-gradient-to-b from-dark-grey to-jet-black border-b border-white/5 z-10">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-xs text-gold tracking-[0.2em] uppercase font-semibold">Our Values</span>
            <h2 className="font-serif text-3xl md:text-5xl text-marble-white tracking-wide font-light uppercase mt-2">
              Why Architects Choose Us
            </h2>
            <div className="w-16 h-[1px] bg-gold mx-auto my-4" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="p-8 rounded-xl glass border border-white/5 flex flex-col items-center text-center">
              <div className="p-4 rounded-full bg-gold/5 border border-gold/20 text-gold mb-6">
                <Award className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-lg tracking-wider text-marble-white uppercase mb-3">Imported Materials</h3>
              <p className="text-xs text-[#888] leading-relaxed">
                Direct connections with Italian, Spanish, and Brazilian quarries ensuring genuine origins and rare lot selections.
              </p>
            </div>

            <div className="p-8 rounded-xl glass border border-white/5 flex flex-col items-center text-center">
              <div className="p-4 rounded-full bg-gold/5 border border-gold/20 text-gold mb-6">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-lg tracking-wider text-marble-white uppercase mb-3">Finest Quality Slabs</h3>
              <p className="text-xs text-[#888] leading-relaxed">
                Exquisite high-density stones checked extensively for hairline cracks, visual uniformity, and epoxy structural sealing.
              </p>
            </div>

            <div className="p-8 rounded-xl glass border border-white/5 flex flex-col items-center text-center">
              <div className="p-4 rounded-full bg-gold/5 border border-gold/20 text-gold mb-6">
                <Flame className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-lg tracking-wider text-marble-white uppercase mb-3">Countertops & Profiling</h3>
              <p className="text-xs text-[#888] leading-relaxed">
                State of the art Italian CNC machinery cutting clean, perfect edge chamfers and customized sink cutouts.
              </p>
            </div>

            <div className="p-8 rounded-xl glass border border-white/5 flex flex-col items-center text-center">
              <div className="p-4 rounded-full bg-gold/5 border border-gold/20 text-gold mb-6">
                <Truck className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-lg tracking-wider text-marble-white uppercase mb-3">Safeguarded Delivery</h3>
              <p className="text-xs text-[#888] leading-relaxed">
                A-frame wooden crate packaging and specialized transport trucks preventing micro-fractures during transit.
              </p>
            </div>

            <div className="p-8 rounded-xl glass border border-white/5 flex flex-col items-center text-center">
              <div className="p-4 rounded-full bg-gold/5 border border-gold/20 text-gold mb-6">
                <Wrench className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-lg tracking-wider text-marble-white uppercase mb-3">Expert Laying Services</h3>
              <p className="text-xs text-[#888] leading-relaxed">
                Our in-house master craftsmen handle stone book-matching, epoxy joining, and Italian diamond-pad floor polishing.
              </p>
            </div>

            <div className="p-8 rounded-xl glass border border-white/5 flex flex-col items-center text-center">
              <div className="p-4 rounded-full bg-gold/5 border border-gold/20 text-gold mb-6">
                <Layers className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-lg tracking-wider text-marble-white uppercase mb-3">Vast Stone Stock</h3>
              <p className="text-xs text-[#888] leading-relaxed">
                Over 2,00,000 sq. ft. of marble and granite slabs stored inside our covered dust-free structural warehouses.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 8. TESTIMONIALS SLIDER */}
      <section className="relative py-24 px-6 bg-jet-black border-b border-white/5 z-10">
        <div className="max-w-4xl mx-auto text-center">
          <span className="text-xs text-gold tracking-[0.2em] uppercase font-semibold">Endorsements</span>
          
          <div className="h-[250px] flex items-center justify-center mt-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={testimonialIdx}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.6 }}
                className="glass-gold p-8 md:p-12 rounded-2xl relative"
              >
                <p className="font-serif text-base md:text-xl text-[#ddd] italic leading-relaxed">
                  "{TESTIMONIALS[testimonialIdx].text}"
                </p>
                <div className="w-10 h-[1px] bg-gold mx-auto my-5" />
                <h4 className="text-sm font-serif tracking-widest text-marble-white uppercase">
                  {TESTIMONIALS[testimonialIdx].name}
                </h4>
                <p className="text-[10px] text-[#777] uppercase tracking-wider mt-1">
                  {TESTIMONIALS[testimonialIdx].role}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Testimonial slider indicators */}
          <div className="flex gap-2 justify-center mt-6">
            {TESTIMONIALS.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setTestimonialIdx(idx)}
                className={`w-1.5 h-1.5 rounded-full transition-all cursor-pointer ${
                  testimonialIdx === idx ? 'bg-gold w-6' : 'bg-white/10'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 9 & 10. CONTACT FORM, LOCATION MAPS & INFO */}
      <section id="contact" className="relative py-24 px-6 max-w-7xl mx-auto border-b border-white/5 z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          
          {/* Left Column: Contact Details & Info */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <span className="text-xs text-gold tracking-[0.2em] uppercase font-semibold">Locate & Connect</span>
              <h2 className="font-serif text-3xl md:text-5xl text-marble-white tracking-wide font-light uppercase mt-2 mb-6">
                Consult With Our Stone Experts
              </h2>
              <p className="text-xs text-[#888] leading-relaxed mb-8">
                Visit our experience center to view complete block variations. Fill out the budget and requirements form, and our design consultants will contact you.
              </p>

              <div className="flex flex-col gap-6 text-xs text-[#aaa]">
                <div className="flex gap-4 items-start">
                  <Phone className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                  <div>
                    <h5 className="text-marble-white font-serif uppercase tracking-widest text-[10px] mb-1">Call Executive</h5>
                    <p>{settings.contact.phone}</p>
                  </div>
                </div>

                <div className="flex gap-4 items-start">
                  <Mail className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                  <div>
                    <h5 className="text-marble-white font-serif uppercase tracking-widest text-[10px] mb-1">Email Inquiries</h5>
                    <p>{settings.contact.email}</p>
                  </div>
                </div>

                <div className="flex gap-4 items-start">
                  <MapPin className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                  <div>
                    <h5 className="text-marble-white font-serif uppercase tracking-widest text-[10px] mb-1">Luxury Showroom</h5>
                    <p className="leading-relaxed">{settings.contact.address}</p>
                  </div>
                </div>

                <div className="flex gap-4 items-start">
                  <Clock className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                  <div>
                    <h5 className="text-marble-white font-serif uppercase tracking-widest text-[10px] mb-1">Working Hours</h5>
                    <p>{settings.contact.workingHours}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Custom Google map embed */}
            <div className="relative w-full h-[180px] rounded-xl overflow-hidden border border-white/5 shadow mt-8">
              <iframe
                title="Vishwa Marbles Location Map"
                src={settings.contact.mapIframeUrl}
                width="100%"
                height="100%"
                style={{ border: 0, filter: 'invert(90%) hue-rotate(180deg) contrast(110%) brightness(95%)' }}
                allowFullScreen={false}
                loading="lazy"
              />
            </div>
          </div>

          {/* Right Column: Contact Request Form */}
          <div className="lg:col-span-7 p-8 rounded-2xl glass border border-white/5 shadow-premium">
            <h3 className="font-serif text-xl tracking-wider text-marble-white uppercase font-light mb-6">
              Start Your Project
            </h3>

            {formStatus.type && (
              <div className={`p-4 rounded-lg mb-6 text-xs uppercase tracking-wider font-semibold ${
                formStatus.type === 'success' ? 'bg-gold/10 border border-gold/30 text-gold' : 'bg-red-500/10 border border-red-500/30 text-red-500'
              }`}>
                {formStatus.msg}
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="flex flex-col gap-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-[10px] text-[#777] tracking-widest uppercase block mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-[#121212] border border-[#333] px-4 py-2.5 text-xs rounded text-marble-white outline-none focus:border-gold"
                    placeholder="Enter your name"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-[#777] tracking-widest uppercase block mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full bg-[#121212] border border-[#333] px-4 py-2.5 text-xs rounded text-marble-white outline-none focus:border-gold"
                    placeholder="e.g. +91 98765 43210"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2">
                  <label className="text-[10px] text-[#777] tracking-widest uppercase block mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full bg-[#121212] border border-[#333] px-4 py-2.5 text-xs rounded text-marble-white outline-none focus:border-gold"
                    placeholder="name@email.com"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-[#777] tracking-widest uppercase block mb-1">Project Type</label>
                  <select
                    value={formData.projectType}
                    onChange={(e) => setFormData({ ...formData, projectType: e.target.value })}
                    className="w-full bg-[#121212] border border-[#333] px-4 py-2.5 text-xs rounded text-marble-white outline-none focus:border-gold"
                  >
                    <option value="Villa">Villa Suite</option>
                    <option value="Hotel">Hotel / Commercial</option>
                    <option value="Kitchen">Kitchen Clad</option>
                    <option value="Bathroom">Master Bath</option>
                    <option value="Temple">Temple Carving</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-[10px] text-[#777] tracking-widest uppercase block mb-1">Budget Allocation</label>
                  <select
                    value={formData.budget}
                    onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                    className="w-full bg-[#121212] border border-[#333] px-4 py-2.5 text-xs rounded text-marble-white outline-none focus:border-gold"
                  >
                    <option value="Premium">Premium Luxury Slabs</option>
                    <option value="Mid-range">High-grade Architectural</option>
                    <option value="Economy">Standard Building Lots</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[10px] text-[#777] tracking-widest uppercase block mb-1">Message / Requirements *</label>
                <textarea
                  required
                  rows={4}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full bg-[#121212] border border-[#333] px-4 py-2.5 text-xs rounded text-marble-white outline-none focus:border-gold resize-none"
                  placeholder="Describe your architecture size, bookmatch requirements..."
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full md:w-auto self-end px-8 py-3 bg-gold hover:bg-gold/80 text-jet-black text-xs font-semibold tracking-widest uppercase rounded-full shadow transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {submitting ? 'Submitting...' : 'Send Message'}
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#050505] border-t border-white/5 py-12 px-6 relative z-10 text-[#666] text-xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-center md:text-left">
            <h4 className="font-serif text-base tracking-[0.2em] text-marble-white uppercase font-light mb-2">
              Vishwa <span className="text-gold">Marbles</span>
            </h4>
            <p className="text-[10px] tracking-wide uppercase">Timeless Architectural Perfection</p>
          </div>

          <div className="flex gap-8 text-[10px] tracking-widest uppercase">
            <a href="#showroom" className="hover:text-gold transition-colors">Showroom</a>
            <a href="#categories" className="hover:text-gold transition-colors">Categories</a>
            <a href="#gallery" className="hover:text-gold transition-colors">Portfolio</a>
            <a href="/admin" className="hover:text-gold transition-colors">Admin Dashboard</a>
          </div>

          <div className="text-center md:text-right">
            <p>© {new Date().getFullYear()} Vishwa Marbles. All rights reserved.</p>
            <p className="text-[9px] uppercase tracking-wider mt-1 text-[#444]">Designed for Ultra Luxury</p>
          </div>
        </div>
      </footer>

      {/* FLOATING WHATSAPP BUTTON */}
      <button
        onClick={() => setIsQuoteModalOpen(true)}
        className="fixed bottom-6 right-6 p-4 bg-[#25D366] hover:bg-[#20ba56] text-white rounded-full shadow-2xl transition-all hover:scale-108 z-999 cursor-pointer flex items-center justify-center border-none outline-none"
        title="Chat on WhatsApp"
      >
        <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">
          <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.517 2.266 2.27 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.37 9.864-9.799.002-2.63-1.023-5.101-2.885-6.97C16.59 1.966 14.12 1.01 11.99 1.01c-5.433 0-9.858 4.37-9.863 9.8-.001 1.77.487 3.5 1.413 5.017l-.955 3.49 3.58-.942.482.271z" />
        </svg>
      </button>

      {/* STICKY MOBILE CALL BUTTON */}
      <div className="md:hidden fixed bottom-0 left-0 w-[calc(100%-80px)] p-3 z-999">
        <a
          href="tel:+917995511388"
          className="w-full py-3 bg-gold text-jet-black font-semibold text-xs tracking-widest uppercase rounded-full shadow-2xl flex items-center justify-center gap-2 cursor-pointer transition-transform hover:scale-102"
        >
          <Phone className="w-4 h-4" />
          Call Now
        </a>
      </div>

      {/* WHATSAPP QUOTE MODAL OVERLAY */}
      <AnimatePresence>
        {isQuoteModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-9999 bg-black/85 flex items-center justify-center p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="w-full max-w-md p-6 glass rounded-2xl border border-white/10 shadow-2xl relative text-left"
            >
              <button
                onClick={() => setIsQuoteModalOpen(false)}
                className="absolute top-4 right-4 text-[#888] hover:text-gold transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="text-center mb-6">
                <Sparkles className="w-8 h-8 text-gold mx-auto mb-2 animate-pulse" />
                <h3 className="font-serif text-xl tracking-wider text-marble-white uppercase font-light">
                  Request Stone Quote
                </h3>
                <p className="text-[9px] text-[#777] uppercase tracking-widest mt-1">
                  Connect on WhatsApp with our Experts
                </p>
              </div>

              <form onSubmit={handleWhatsAppQuoteSubmit} className="flex flex-col gap-4 text-xs text-marble-white">
                <div>
                  <label className="text-[10px] text-[#888] tracking-widest uppercase block mb-1">Your Name *</label>
                  <input
                    type="text"
                    required
                    value={quoteFormData.name}
                    onChange={(e) => setQuoteFormData({ ...quoteFormData, name: e.target.value })}
                    className="w-full bg-[#121212] border border-[#333] px-3.5 py-2.5 rounded text-marble-white outline-none focus:border-gold"
                    placeholder="Enter your name"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-[#888] tracking-widest uppercase block mb-1">Mobile Number *</label>
                  <input
                    type="tel"
                    required
                    value={quoteFormData.phone}
                    onChange={(e) => setQuoteFormData({ ...quoteFormData, phone: e.target.value })}
                    className="w-full bg-[#121212] border border-[#333] px-3.5 py-2.5 rounded text-marble-white outline-none focus:border-gold"
                    placeholder="e.g. 79955 11388"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-[#888] tracking-widest uppercase block mb-1">Where are you from? (City/State) *</label>
                  <input
                    type="text"
                    required
                    value={quoteFormData.from}
                    onChange={(e) => setQuoteFormData({ ...quoteFormData, from: e.target.value })}
                    className="w-full bg-[#121212] border border-[#333] px-3.5 py-2.5 rounded text-marble-white outline-none focus:border-gold"
                    placeholder="e.g. Hyderabad, TS"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-[#888] tracking-widest uppercase block mb-1">Material Interest *</label>
                  <select
                    value={quoteFormData.interest}
                    onChange={(e) => setQuoteFormData({ ...quoteFormData, interest: e.target.value })}
                    className="w-full bg-[#121212] border border-[#333] px-3.5 py-2.5 rounded text-marble-white outline-none focus:border-gold"
                  >
                    <option value="Imported Marble">Imported Marble</option>
                    <option value="Indian Marble">Indian Marble</option>
                    <option value="Granite">Granite</option>
                    <option value="Tiles">Tiles</option>
                    <option value="Quartz">Quartz</option>
                    <option value="Sanitary Ware">Sanitary Ware</option>
                    <option value="Interior Solutions">Interior Solutions</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 bg-gold hover:bg-gold/80 text-jet-black font-semibold tracking-widest uppercase rounded-full shadow transition-all cursor-pointer mt-2 flex items-center justify-center gap-2"
                >
                  {submitting ? 'Connecting...' : 'Start Chat on WhatsApp'}
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.517 2.27 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.37 9.864-9.799.002-2.63-1.023-5.101-2.885-6.97C16.59 1.966 14.12 1.01 11.99 1.01c-5.433 0-9.858 4.37-9.863 9.8-.001 1.77.487 3.5 1.413 5.017l-.955 3.49 3.58-.942.482.271z" />
                  </svg>
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
