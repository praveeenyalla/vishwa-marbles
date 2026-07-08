'use strict';
'use client';

import { useState, useEffect } from 'react';
import { 
  Lock, 
  LayoutDashboard, 
  BookOpen, 
  Package, 
  FolderHeart, 
  MessageSquare, 
  Settings as SettingsIcon, 
  LogOut, 
  Plus, 
  Edit, 
  Trash2, 
  Copy, 
  Download, 
  FolderPlus, 
  ArrowUp, 
  ArrowDown, 
  Sparkles, 
  Upload, 
  Globe, 
  AlertCircle,
  Eye,
  X
} from 'lucide-react';
import PageEditor from '@/components/PageEditor';

const API_BASE = 'http://localhost:5000/api';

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
    }
  ],
  'bk-2': [
    {
      _id: 'p-2',
      bookId: 'bk-2',
      order: 1,
      front: {
        images: [{ id: '3', url: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80', x: 10, y: 10, width: 80, height: 50, rotation: 0, caption: 'Imperial Gold Countertop' }],
        materialName: 'Imperial Gold Granite',
        description: 'Hard-wearing Indian granite featuring a rich gold color background with subtle quartz patterns.',
        price: '$45 per sq. ft.',
        stock: 'In Stock',
        tags: ['Granite', 'Gold']
      },
      back: {
        images: [{ id: '4', url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80', x: 10, y: 10, width: 80, height: 50, rotation: 0, caption: 'Matt finish Quartz kitchen' }],
        materialName: 'Luxury Matt Quartz',
        description: 'Engineered quartz slab with pristine finish, heat resistant, perfect for high-end kitchen worktops.',
        price: '$65 per sq. ft.',
        stock: 'In Stock',
        tags: ['Quartz', 'Kitchen']
      }
    }
  ]
};

export default function AdminPage() {

  const [token, setToken] = useState<string | null>(null);
  const [isDevMode, setIsDevMode] = useState(false); // Fallback for quick preview
  
  // Auth state
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [errorMsg, setErrorMsg] = useState('');
  
  // Tab controller
  const [activeTab, setActiveTab] = useState<'dashboard' | 'books' | 'products' | 'media' | 'enquiries' | 'settings'>('dashboard');

  // Database lists
  const [books, setBooks] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [media, setMedia] = useState<any[]>([]);
  const [folders, setFolders] = useState<string[]>(['/']);
  const [selectedFolder, setSelectedFolder] = useState('/');
  const [newFolderName, setNewFolderName] = useState('');
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [settings, setSettings] = useState<any>({
    logo: '',
    colors: { gold: '#C9A54D' },
    contact: { phone: '', email: '', address: '', workingHours: '', mapIframeUrl: '' },
    seo: { title: '', description: '', keywords: '', googleAnalyticsId: '' }
  });

  // Editor states
  const [editingBookId, setEditingBookId] = useState<string | null>(null);
  const [editingBookPages, setEditingBookPages] = useState<any[]>([]);
  const [selectedPageId, setSelectedPageId] = useState<string | null>(null);
  const [selectedPageSide, setSelectedPageSide] = useState<'front' | 'back'>('front');

  // Modal / Form states
  const [showBookModal, setShowBookModal] = useState(false);
  const [bookFormData, setBookFormData] = useState({ title: '', description: '', coverImage: '' });
  
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any | null>(null);
  const [productFormData, setProductFormData] = useState({
    name: '', category: 'Imported Marble', description: '', images: [] as string[], price: '', stock: 'In Stock', featured: false, tags: ''
  });

  const [replyEnquiryId, setReplyEnquiryId] = useState<string | null>(null);
  const [replyMessage, setReplyMessage] = useState('');

  // Check login on load
  useEffect(() => {
    const savedToken = localStorage.getItem('vishwa_admin_token');
    if (savedToken) {
      setToken(savedToken);
      fetchDashboardData(savedToken);
    } else {
      setIsDevMode(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch all backend data
  const fetchDashboardData = async (authToken: string) => {
    const headers = { 'Authorization': `Bearer ${authToken}` };
    try {
      // Books
      const booksRes = await fetch(`${API_BASE}/books`, { headers });
      if (booksRes.ok) setBooks(await booksRes.json());

      // Products
      const productsRes = await fetch(`${API_BASE}/products`, { headers });
      if (productsRes.ok) setProducts(await productsRes.json());

      // Media
      const mediaRes = await fetch(`${API_BASE}/media`, { headers });
      if (mediaRes.ok) setMedia(await mediaRes.json());

      const foldersRes = await fetch(`${API_BASE}/media/folders`, { headers });
      if (foldersRes.ok) setFolders(await foldersRes.json());

      // Enquiries
      const enquiriesRes = await fetch(`${API_BASE}/enquiries`, { headers });
      if (enquiriesRes.ok) setEnquiries(await enquiriesRes.json());

      // Settings
      const settingsRes = await fetch(`${API_BASE}/settings`, { headers });
      if (settingsRes.ok) setSettings(await settingsRes.json());
      
      setIsDevMode(false);
    } catch (err) {
      console.warn('API offline. Enabling visual development mock mode.');
      setIsDevMode(true);
      loadMockDashboardData();
    }
  };

  const loadMockDashboardData = () => {
    setBooks([
      { _id: 'bk-1', title: 'Imported Marble Collection', description: 'Italian and Greek marbles.', coverImage: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80' },
      { _id: 'bk-2', title: 'Granite & Quartz Collection', description: 'Hard wearing natural slabs.', coverImage: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80' }
    ]);
    setProducts([
      { _id: 'p-1', name: 'Statue Carrara White', category: 'Imported Marble', price: '$180 per sq. ft.', stock: 'In Stock', featured: true },
      { _id: 'p-2', name: 'Nero Portoro Black', category: 'Imported Marble', price: '$320 per sq. ft.', stock: 'In Stock', featured: true }
    ]);
    setMedia([
      { url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80', filename: 'italian-marble-white.jpg', fileType: 'image', folder: '/' },
      { url: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80', filename: 'granite-kitchen.jpg', fileType: 'image', folder: '/' }
    ]);
    setEnquiries([
      { _id: 'enq-1', name: 'Amit Sharma', phone: '9876543210', email: 'amit@gmail.com', projectType: 'Villa', budget: 'Premium', message: 'Need bookmatch Statuario marble layouts.', status: 'pending', createdAt: new Date().toISOString() }
    ]);
  };

  // Login handler
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      if (res.ok) {
        const data = await res.json();
        localStorage.setItem('vishwa_admin_token', data.token);
        setToken(data.token);
        fetchDashboardData(data.token);
      } else {
        const data = await res.json();
        setErrorMsg(data.message || 'Invalid login details.');
      }
    } catch (err) {
      // Dev mode password bypass for local UI previewing
      if (username === 'admin' && password === 'admin123') {
        localStorage.setItem('vishwa_admin_token', 'mock-token');
        setToken('mock-token');
        setIsDevMode(true);
        loadMockDashboardData();
      } else {
        setErrorMsg('Database offline. Type username admin & password admin123 to use visual mock mode.');
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('vishwa_admin_token');
    setToken(null);
    setEditingBookId(null);
  };

  // --- BOOK & PAGES ACTIONS ---

  const handleCreateBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isDevMode) {
      const newBook = { _id: `bk-${Date.now()}`, ...bookFormData };
      setBooks([...books, newBook]);
      setShowBookModal(false);
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/books`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(bookFormData)
      });
      if (res.ok) {
        fetchDashboardData(token!);
        setShowBookModal(false);
        setBookFormData({ title: '', description: '', coverImage: '' });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteBook = async (id: string) => {
    if (!confirm('Are you sure you want to delete this collection and all its pages?')) return;
    if (isDevMode) {
      setBooks(books.filter((b) => b._id !== id));
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/books/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) fetchDashboardData(token!);
    } catch (err) {
      console.error(err);
    }
  };

  const editBookPages = async (bookId: string) => {
    setEditingBookId(bookId);
    if (isDevMode) {
      const mockPages = MOCK_PAGES[bookId] || [];
      setEditingBookPages(mockPages);
      if (mockPages.length > 0) {
        setSelectedPageId(mockPages[0]._id);
      } else {
        setSelectedPageId(null);
      }
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/books/${bookId}`);
      if (res.ok) {
        const data = await res.json();
        setEditingBookPages(data.pages);
        if (data.pages.length > 0) setSelectedPageId(data.pages[0]._id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddPage = async () => {
    if (!editingBookId) return;
    if (isDevMode) {
      const newPage = {
        _id: `p-${Date.now()}`,
        bookId: editingBookId,
        order: editingBookPages.length + 1,
        front: { images: [], materialName: 'New Front Page', description: '', tags: [] },
        back: { images: [], materialName: 'New Back Page', description: '', tags: [] }
      };
      const updated = [...editingBookPages, newPage];
      setEditingBookPages(updated);
      setSelectedPageId(newPage._id);
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/books/${editingBookId}/pages`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({})
      });
      if (res.ok) {
        const pageData = await res.json();
        setEditingBookPages([...editingBookPages, pageData]);
        setSelectedPageId(pageData._id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSavePageLayout = async () => {
    if (!selectedPageId) return;
    const pageToSave = editingBookPages.find((p) => p._id === selectedPageId);
    if (!pageToSave) return;

    if (isDevMode) {
      alert('Page layout changes updated in local state preview.');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/books/pages/${selectedPageId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(pageToSave)
      });
      if (res.ok) {
        alert('Page layout saved successfully!');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeletePage = async (pageId: string) => {
    if (!confirm('Are you sure you want to delete this sheet?')) return;
    if (isDevMode) {
      const updated = editingBookPages.filter((p) => p._id !== pageId);
      setEditingBookPages(updated);
      setSelectedPageId(updated.length > 0 ? updated[0]._id : null);
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/books/pages/${pageId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const updated = editingBookPages.filter((p) => p._id !== pageId);
        setEditingBookPages(updated);
        setSelectedPageId(updated.length > 0 ? updated[0]._id : null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDuplicatePage = async (pageId: string) => {
    if (isDevMode) {
      const pageToDupe = editingBookPages.find((p) => p._id === pageId);
      if (!pageToDupe) return;
      const duped = {
        ...pageToDupe,
        _id: `p-${Date.now()}`,
        order: pageToDupe.order + 1
      };
      setEditingBookPages([...editingBookPages, duped]);
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/books/pages/${pageId}/duplicate`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setEditingBookPages([...editingBookPages, data]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // --- PRODUCTS CRUD ---

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...productFormData,
      tags: productFormData.tags.split(',').map((t) => t.trim()).filter(Boolean)
    };

    if (isDevMode) {
      if (editingProduct) {
        setProducts(products.map((p) => p._id === editingProduct._id ? { ...p, ...payload } : p));
      } else {
        setProducts([...products, { _id: `p-${Date.now()}`, ...payload }]);
      }
      setShowProductModal(false);
      return;
    }

    try {
      const method = editingProduct ? 'PUT' : 'POST';
      const endpoint = editingProduct ? `${API_BASE}/products/${editingProduct._id}` : `${API_BASE}/products`;
      const res = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        fetchDashboardData(token!);
        setShowProductModal(false);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Delete this product?')) return;
    if (isDevMode) {
      setProducts(products.filter((p) => p._id !== id));
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/products/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) fetchDashboardData(token!);
    } catch (err) {
      console.error(err);
    }
  };

  // --- MEDIA LIBRARY ACTIONS ---

  const handleMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    if (isDevMode) {
      const items: any[] = [];
      for (let i = 0; i < files.length; i++) {
        items.push({
          url: URL.createObjectURL(files[i]),
          filename: files[i].name,
          fileType: 'image',
          folder: selectedFolder
        });
      }
      setMedia([...media, ...items]);
      alert('Mock files uploaded in preview.');
      return;
    }

    const formData = new FormData();
    for (let i = 0; i < files.length; i++) {
      formData.append('files', files[i]);
    }
    formData.append('folder', selectedFolder);

    try {
      const res = await fetch(`${API_BASE}/media/upload`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      if (res.ok) {
        fetchDashboardData(token!);
        alert('Media uploaded successfully!');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteMedia = async (id: string) => {
    if (!confirm('Delete this file from library?')) return;
    if (isDevMode) {
      setMedia(media.filter((m, idx) => idx !== parseInt(id)));
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/media/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) fetchDashboardData(token!);
    } catch (err) {
      console.error(err);
    }
  };

  // --- ENQUIRIES ACTIONS ---

  const handleUpdateEnquiry = async (id: string, status: string) => {
    if (isDevMode) {
      setEnquiries(enquiries.map((e) => e._id === id ? { ...e, status } : e));
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/enquiries/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      if (res.ok) fetchDashboardData(token!);
    } catch (err) {
      console.error(err);
    }
  };

  const handleExportCSV = async () => {
    try {
      const response = await fetch(`${API_BASE}/enquiries/export`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'customer_enquiries.csv';
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      console.error(err);
    }
  };

  // --- SETTINGS SAVE ---
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isDevMode) {
      alert('Settings simulated update.');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/settings`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(settings)
      });
      if (res.ok) {
        alert('Branding and configuration updated successfully!');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Page Editor change callback
  const onPageLayoutChange = (updatedSide: any) => {
    setEditingBookPages(
      editingBookPages.map((p) => 
        p._id === selectedPageId 
          ? { ...p, [selectedPageSide]: updatedSide }
          : p
      )
    );
  };

  // Render Login state if not authenticated
  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 relative">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(201,165,77,0.05)_0%,transparent_70%)] pointer-events-none" />
        
        <form onSubmit={handleLogin} className="w-full max-w-md p-8 glass rounded-2xl border border-white/5 shadow-premium flex flex-col gap-6">
          <div className="text-center">
            <Lock className="w-10 h-10 text-gold mx-auto mb-3" />
            <h2 className="font-serif text-2xl tracking-wider text-marble-white uppercase font-light">
              Admin Portal
            </h2>
            <p className="text-[10px] text-[#777] uppercase tracking-widest mt-1">Vishwa Marbles Secure Area</p>
          </div>

          {errorMsg && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-500 rounded text-xs text-center font-medium">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="text-[10px] text-[#888] tracking-widest uppercase block mb-1">Username</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-[#121212] border border-[#333] px-4 py-2.5 text-xs rounded text-marble-white outline-none focus:border-gold"
            />
          </div>

          <div>
            <label className="text-[10px] text-[#888] tracking-widest uppercase block mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#121212] border border-[#333] px-4 py-2.5 text-xs rounded text-marble-white outline-none focus:border-gold"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-gold hover:bg-gold/80 text-jet-black text-xs font-semibold tracking-widest uppercase rounded-full shadow transition-all cursor-pointer"
          >
            Authenticate
          </button>
        </form>
      </div>
    );
  }

  // Active page object inside editor
  const activePageObj = editingBookPages.find((p) => p._id === selectedPageId);

  return (
    <div className="flex min-h-screen text-marble-white bg-jet-black relative">
      
      {/* Dev Mode Banner */}
      {isDevMode && (
        <div className="absolute top-0 right-0 left-0 bg-gold/10 border-b border-gold/30 p-2 text-center text-xs text-gold font-medium tracking-widest uppercase z-9999 flex items-center justify-center gap-2">
          <AlertCircle className="w-4 h-4" />
          Offline Visual Preview Mode. Slabs, folders, and settings simulated.
        </div>
      )}

      {/* 1. SIDEBAR */}
      <aside className="w-[260px] bg-[#050505] border-r border-white/5 flex flex-col justify-between p-6 shrink-0 relative z-40 pt-16">
        <div>
          <div className="mb-10 text-center md:text-left">
            <h3 className="font-serif text-lg tracking-widest text-marble-white uppercase font-light">
              Vishwa <span className="text-gold font-normal">Dashboard</span>
            </h3>
            <span className="text-[8px] tracking-widest text-[#555] uppercase font-semibold">Luxury Portal</span>
          </div>

          <nav className="flex flex-col gap-2">
            {[
              { id: 'dashboard', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
              { id: 'books', label: 'Virtual Books', icon: <BookOpen className="w-4 h-4" /> },
              { id: 'products', label: 'Products', icon: <Package className="w-4 h-4" /> },
              { id: 'media', label: 'Media Library', icon: <FolderHeart className="w-4 h-4" /> },
              { id: 'enquiries', label: 'Enquiries', icon: <MessageSquare className="w-4 h-4" /> },
              { id: 'settings', label: 'Site Settings', icon: <SettingsIcon className="w-4 h-4" /> },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => { setActiveTab(tab.id as any); setEditingBookId(null); }}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-xs font-semibold tracking-wider uppercase transition-all text-left cursor-pointer ${
                  activeTab === tab.id && !editingBookId
                    ? 'bg-gold text-jet-black'
                    : 'text-[#888] hover:text-marble-white hover:bg-white/5'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 text-xs font-semibold tracking-wider uppercase text-red-500 hover:text-red-400 hover:bg-red-500/5 rounded-lg transition-all text-left mt-auto cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          Logout Portal
        </button>
      </aside>

      {/* 2. MAIN CONTENT SCREEN */}
      <main className="flex-grow p-10 pt-20 overflow-y-auto z-10">
        
        {/* --- BOOK PAGES CANVAS EDITOR OVERLAY ROUTE --- */}
        {editingBookId && (
          <div className="flex flex-col gap-6">
            <div className="flex justify-between items-center border-b border-[#222] pb-4">
              <div>
                <span className="text-[10px] text-gold tracking-widest uppercase font-semibold">Visual Layout Designer</span>
                <h3 className="text-2xl font-serif tracking-wider uppercase font-light">
                  {books.find((b) => b._id === editingBookId)?.title}
                </h3>
              </div>
              <div className="flex gap-3">
                <button 
                  onClick={handleSavePageLayout}
                  className="px-5 py-2 bg-gold hover:bg-gold/80 text-jet-black text-xs tracking-widest uppercase font-semibold rounded-full shadow transition-all cursor-pointer"
                >
                  Save Layout
                </button>
                <button 
                  onClick={() => setEditingBookId(null)}
                  className="px-5 py-2 border border-white/10 hover:border-gold/30 text-xs tracking-widest uppercase rounded-full transition-all cursor-pointer glass"
                >
                  Exit Editor
                </button>
              </div>
            </div>

            {/* Left/Right layouts sidebar mapping */}
            <div className="grid grid-cols-12 gap-8">
              {/* Pages Sheets list */}
              <div className="col-span-3 bg-[#0c0c0c] border border-white/5 rounded-xl p-4 flex flex-col gap-2 max-h-[600px] overflow-y-auto">
                <div className="flex justify-between items-center mb-3">
                  <h4 className="text-[10px] text-[#777] tracking-wider uppercase">Page Sheets</h4>
                  <button 
                    onClick={handleAddPage}
                    className="p-1 hover:bg-white/5 text-gold border border-gold/20 rounded cursor-pointer"
                    title="Add Sheet"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {editingBookPages.map((page, idx) => (
                  <div
                    key={page._id}
                    className={`p-3 rounded border text-xs cursor-pointer transition-all flex flex-col gap-2 relative ${
                      selectedPageId === page._id 
                        ? 'border-gold bg-gold/5' 
                        : 'border-[#222] hover:border-white/20 hover:bg-white/5'
                    }`}
                    onClick={() => setSelectedPageId(page._id)}
                  >
                    <div className="flex justify-between items-center font-semibold">
                      <span>Sheet {idx + 1}</span>
                      <div className="flex gap-1.5 items-center">
                        <button 
                          onClick={(e) => { e.stopPropagation(); handleDuplicatePage(page._id); }}
                          className="hover:text-gold text-[#555]"
                          title="Duplicate Page"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button 
                          onClick={(e) => { e.stopPropagation(); handleDeletePage(page._id); }}
                          className="hover:text-red-500 text-[#555]"
                          title="Delete Page"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="text-[10px] text-[#777] truncate">
                      F: {page.front.materialName || 'Empty'}
                    </div>
                    <div className="text-[10px] text-[#777] truncate">
                      B: {page.back.materialName || 'Empty'}
                    </div>
                  </div>
                ))}
              </div>

              {/* Main Visual Drag Editor */}
              <div className="col-span-9 bg-[#0c0c0c] border border-white/5 rounded-xl p-6">
                {activePageObj ? (
                  <div className="flex flex-col gap-6">
                    {/* Front vs Back toggler */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => setSelectedPageSide('front')}
                        className={`px-4 py-1.5 text-xs font-semibold tracking-wider uppercase rounded ${
                          selectedPageSide === 'front' 
                            ? 'bg-gold text-jet-black' 
                            : 'bg-[#222] text-[#888] hover:text-marble-white'
                        }`}
                      >
                        Front Side
                      </button>
                      <button
                        onClick={() => setSelectedPageSide('back')}
                        className={`px-4 py-1.5 text-xs font-semibold tracking-wider uppercase rounded ${
                          selectedPageSide === 'back' 
                            ? 'bg-gold text-jet-black' 
                            : 'bg-[#222] text-[#888] hover:text-marble-white'
                        }`}
                      >
                        Back Side
                      </button>
                    </div>

                    <PageEditor 
                      pageSideData={activePageObj[selectedPageSide]} 
                      onChange={onPageLayoutChange} 
                      mediaLibrary={media.filter((m) => m.fileType === 'image')} 
                    />
                  </div>
                ) : (
                  <div className="flex flex-col justify-center items-center py-20 text-[#555]">
                    <Sparkles className="w-12 h-12 mb-2 text-[#444] animate-pulse" />
                    <p className="text-xs uppercase tracking-widest font-semibold">No Pages in this Book</p>
                    <button 
                      onClick={handleAddPage}
                      className="mt-4 px-4 py-2 border border-gold text-gold text-xs uppercase tracking-widest hover:bg-gold hover:text-jet-black transition-all cursor-pointer font-semibold rounded-full"
                    >
                      Add First Page Sheet
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* --- OVERVIEW TAB --- */}
        {activeTab === 'dashboard' && !editingBookId && (
          <div className="flex flex-col gap-8">
            <h3 className="font-serif text-3xl tracking-wide uppercase font-light border-b border-[#222] pb-4">
              Dashboard Overview
            </h3>

            {/* Quick stats grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="p-6 rounded-xl glass border border-white/5">
                <span className="text-[10px] text-[#777] tracking-widest uppercase">Themed Catalogs</span>
                <div className="text-3xl font-serif text-gold font-light mt-1">{books.length}</div>
              </div>
              <div className="p-6 rounded-xl glass border border-white/5">
                <span className="text-[10px] text-[#777] tracking-widest uppercase">Total Products</span>
                <div className="text-3xl font-serif text-gold font-light mt-1">{products.length}</div>
              </div>
              <div className="p-6 rounded-xl glass border border-white/5">
                <span className="text-[10px] text-[#777] tracking-widest uppercase">Media Library</span>
                <div className="text-3xl font-serif text-gold font-light mt-1">{media.length} items</div>
              </div>
              <div className="p-6 rounded-xl glass border border-white/5">
                <span className="text-[10px] text-[#777] tracking-widest uppercase">Pending Enquiries</span>
                <div className="text-3xl font-serif text-gold font-light mt-1">
                  {enquiries.filter((e) => e.status === 'pending').length}
                </div>
              </div>
            </div>

            {/* Recent enquiries list */}
            <div className="bg-[#0c0c0c] border border-white/5 rounded-xl p-6">
              <h4 className="font-serif text-lg tracking-wider text-marble-white uppercase font-light mb-4">
                Recent Customer Enquiries
              </h4>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[#222] text-[#777] uppercase tracking-wider">
                      <th className="pb-3 font-semibold">Customer</th>
                      <th className="pb-3 font-semibold">Project</th>
                      <th className="pb-3 font-semibold">Message</th>
                      <th className="pb-3 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {enquiries.slice(0, 5).map((enq) => (
                      <tr key={enq._id} className="border-b border-[#111] hover:bg-white/1">
                        <td className="py-3.5">
                          <div className="font-semibold text-marble-white">{enq.name}</div>
                          <div className="text-[10px] text-[#555] mt-0.5">{enq.phone} | {enq.email}</div>
                        </td>
                        <td className="py-3.5">
                          <div className="text-marble-white">{enq.projectType}</div>
                          <div className="text-[10px] text-gold mt-0.5 font-semibold">{enq.budget}</div>
                        </td>
                        <td className="py-3.5 text-[#888] max-w-[200px] truncate">{enq.message}</td>
                        <td className="py-3.5">
                          <span className={`px-2 py-1 rounded text-[9px] uppercase tracking-wider font-semibold ${
                            enq.status === 'completed' ? 'bg-gold/10 text-gold' : 'bg-yellow-500/10 text-yellow-500'
                          }`}>
                            {enq.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {enquiries.length === 0 && (
                      <tr>
                        <td colSpan={4} className="text-center py-6 text-[#555]">No enquiries found</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* --- BOOKS TAB --- */}
        {activeTab === 'books' && !editingBookId && (
          <div className="flex flex-col gap-6">
            <div className="flex justify-between items-center border-b border-[#222] pb-4">
              <h3 className="font-serif text-3xl tracking-wide uppercase font-light">
                Manage Catalogs
              </h3>
              <button 
                onClick={() => setShowBookModal(true)}
                className="px-5 py-2 bg-gold hover:bg-gold/80 text-jet-black text-xs font-semibold tracking-widest uppercase rounded-full shadow transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                Create Book
              </button>
            </div>

            {/* Books catalog cards layout */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {books.map((book) => (
                <div key={book._id} className="glass rounded-xl border border-white/5 overflow-hidden flex flex-col h-[340px]">
                  <div className="h-[50%] relative overflow-hidden bg-[#111]">
                    {book.coverImage && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img 
                        src={book.coverImage} 
                        alt={book.title} 
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <div className="p-5 flex-grow flex flex-col justify-between">
                    <div>
                      <h4 className="font-serif text-base uppercase tracking-wider text-marble-white truncate font-light">
                        {book.title}
                      </h4>
                      <p className="text-[11px] text-[#777] line-clamp-2 mt-2 leading-relaxed">
                        {book.description}
                      </p>
                    </div>

                    <div className="flex justify-between items-center mt-4">
                      <button
                        onClick={() => editBookPages(book._id)}
                        className="text-xs text-gold font-semibold uppercase tracking-wider hover:underline cursor-pointer flex items-center gap-1"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        Edit Pages
                      </button>
                      <button
                        onClick={() => handleDeleteBook(book._id)}
                        className="text-xs text-red-500 font-semibold uppercase tracking-wider hover:underline cursor-pointer flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Create Book Modal */}
            {showBookModal && (
              <div className="fixed inset-0 z-9999 bg-black/80 flex items-center justify-center p-4">
                <form 
                  onSubmit={handleCreateBook}
                  className="w-full max-w-md p-6 glass rounded-2xl border border-white/5 shadow-2xl flex flex-col gap-4"
                >
                  <div className="flex justify-between items-center border-b border-[#222] pb-3">
                    <h4 className="font-serif text-lg tracking-wider text-marble-white uppercase font-light">
                      Create Catalog Book
                    </h4>
                    <button 
                      type="button" 
                      onClick={() => setShowBookModal(false)}
                      className="p-1 text-[#666] hover:text-marble-white cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div>
                    <label className="text-[10px] text-[#777] tracking-widest uppercase block mb-1">Book Title *</label>
                    <input
                      type="text"
                      required
                      value={bookFormData.title}
                      onChange={(e) => setBookFormData({ ...bookFormData, title: e.target.value })}
                      className="w-full bg-[#121212] border border-[#333] px-3 py-2 text-xs rounded text-marble-white outline-none focus:border-gold"
                      placeholder="e.g. Imported Marble Collection"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] text-[#777] tracking-widest uppercase block mb-1">Description</label>
                    <textarea
                      value={bookFormData.description}
                      onChange={(e) => setBookFormData({ ...bookFormData, description: e.target.value })}
                      className="w-full bg-[#121212] border border-[#333] px-3 py-2 text-xs rounded text-marble-white outline-none focus:border-gold h-20 resize-none"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] text-[#777] tracking-widest uppercase block mb-1">Cover Image URL</label>
                    <input
                      type="text"
                      value={bookFormData.coverImage}
                      onChange={(e) => setBookFormData({ ...bookFormData, coverImage: e.target.value })}
                      className="w-full bg-[#121212] border border-[#333] px-3 py-2 text-xs rounded text-marble-white outline-none focus:border-gold"
                      placeholder="Select from media library"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-gold hover:bg-gold/80 text-jet-black text-xs font-semibold tracking-widest uppercase rounded-full shadow transition-all cursor-pointer mt-2"
                  >
                    Create Catalog
                  </button>
                </form>
              </div>
            )}
          </div>
        )}

        {/* --- PRODUCTS TAB --- */}
        {activeTab === 'products' && (
          <div className="flex flex-col gap-6">
            <div className="flex justify-between items-center border-b border-[#222] pb-4">
              <h3 className="font-serif text-3xl tracking-wide uppercase font-light">
                Product Inventory
              </h3>
              <button 
                onClick={() => { setEditingProduct(null); setProductFormData({ name: '', category: 'Imported Marble', description: '', images: [], price: '', stock: 'In Stock', featured: false, tags: '' }); setShowProductModal(true); }}
                className="px-5 py-2 bg-gold hover:bg-gold/80 text-jet-black text-xs font-semibold tracking-widest uppercase rounded-full shadow transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Product
              </button>
            </div>

            {/* Products Table */}
            <div className="bg-[#0c0c0c] border border-white/5 rounded-xl p-6">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[#222] text-[#777] uppercase tracking-wider font-semibold">
                      <th className="pb-3">Product Name</th>
                      <th className="pb-3">Category</th>
                      <th className="pb-3">Price</th>
                      <th className="pb-3">Stock</th>
                      <th className="pb-3">Featured</th>
                      <th className="pb-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((prod) => (
                      <tr key={prod._id} className="border-b border-[#111] hover:bg-white/1">
                        <td className="py-3 font-semibold text-marble-white">{prod.name}</td>
                        <td className="py-3 text-[#aaa]">{prod.category}</td>
                        <td className="py-3 text-gold font-semibold">{prod.price || 'Request'}</td>
                        <td className="py-3 text-[#aaa] uppercase tracking-wide">{prod.stock}</td>
                        <td className="py-3">
                          {prod.featured ? (
                            <span className="text-[9px] uppercase bg-gold/10 text-gold px-2 py-0.5 rounded font-semibold">Yes</span>
                          ) : (
                            <span className="text-[9px] uppercase bg-white/5 text-[#555] px-2 py-0.5 rounded">No</span>
                          )}
                        </td>
                        <td className="py-3 text-right flex gap-3 justify-end">
                          <button
                            onClick={() => {
                              setEditingProduct(prod);
                              setProductFormData({
                                name: prod.name,
                                category: prod.category,
                                description: prod.description || '',
                                images: prod.images || [],
                                price: prod.price || '',
                                stock: prod.stock || 'In Stock',
                                featured: prod.featured || false,
                                tags: prod.tags?.join(', ') || ''
                              });
                              setShowProductModal(true);
                            }}
                            className="text-gold hover:underline cursor-pointer flex items-center gap-1"
                          >
                            <Edit className="w-3.5 h-3.5" />
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(prod._id)}
                            className="text-red-500 hover:underline cursor-pointer flex items-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                    {products.length === 0 && (
                      <tr>
                        <td colSpan={6} className="text-center py-6 text-[#555]">No products in inventory</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Product Create / Edit Modal */}
            {showProductModal && (
              <div className="fixed inset-0 z-9999 bg-black/80 flex items-center justify-center p-4">
                <form 
                  onSubmit={handleSaveProduct}
                  className="w-full max-w-lg p-6 glass rounded-2xl border border-white/5 shadow-2xl flex flex-col gap-4 max-h-[90vh] overflow-y-auto"
                >
                  <div className="flex justify-between items-center border-b border-[#222] pb-3">
                    <h4 className="font-serif text-lg tracking-wider text-marble-white uppercase font-light">
                      {editingProduct ? 'Edit Product Item' : 'Add Product Item'}
                    </h4>
                    <button type="button" onClick={() => setShowProductModal(false)} className="p-1 text-[#666] hover:text-marble-white cursor-pointer">
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] text-[#777] tracking-widest uppercase block mb-1">Product Name *</label>
                      <input
                        type="text"
                        required
                        value={productFormData.name}
                        onChange={(e) => setProductFormData({ ...productFormData, name: e.target.value })}
                        className="w-full bg-[#121212] border border-[#333] px-3 py-2 text-xs rounded text-marble-white outline-none focus:border-gold"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-[#777] tracking-widest uppercase block mb-1">Category *</label>
                      <select
                        value={productFormData.category}
                        onChange={(e) => setProductFormData({ ...productFormData, category: e.target.value })}
                        className="w-full bg-[#121212] border border-[#333] px-3 py-2 text-xs rounded text-marble-white outline-none focus:border-gold"
                      >
                        <option value="Granite">Granite</option>
                        <option value="Imported Marble">Imported Marble</option>
                        <option value="Indian Marble">Indian Marble</option>
                        <option value="Tiles">Tiles</option>
                        <option value="Kitchen Countertops">Kitchen Countertops</option>
                        <option value="Quartz">Quartz</option>
                        <option value="Sanitary Ware">Sanitary Ware</option>
                        <option value="Bathroom Accessories">Bathroom Accessories</option>
                        <option value="Kitchen Accessories">Kitchen Accessories</option>
                        <option value="Cupboards">Cupboards</option>
                        <option value="Interior Solutions">Interior Solutions</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] text-[#777] tracking-widest uppercase block mb-1">Description</label>
                    <textarea
                      value={productFormData.description}
                      onChange={(e) => setProductFormData({ ...productFormData, description: e.target.value })}
                      className="w-full bg-[#121212] border border-[#333] px-3 py-2 text-xs rounded text-marble-white outline-none focus:border-gold h-20 resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] text-[#777] tracking-widest uppercase block mb-1">Price Info</label>
                      <input
                        type="text"
                        value={productFormData.price}
                        onChange={(e) => setProductFormData({ ...productFormData, price: e.target.value })}
                        className="w-full bg-[#121212] border border-[#333] px-3 py-2 text-xs rounded text-marble-white outline-none focus:border-gold"
                        placeholder="e.g. $45 per sq. ft."
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-[#777] tracking-widest uppercase block mb-1">Inventory status</label>
                      <input
                        type="text"
                        value={productFormData.stock}
                        onChange={(e) => setProductFormData({ ...productFormData, stock: e.target.value })}
                        className="w-full bg-[#121212] border border-[#333] px-3 py-2 text-xs rounded text-marble-white outline-none focus:border-gold"
                        placeholder="e.g. In Stock"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 items-center">
                    <div>
                      <label className="text-[10px] text-[#777] tracking-widest uppercase block mb-1">Product Slabs Images (Comma Separated)</label>
                      <input
                        type="text"
                        value={productFormData.images.join(', ')}
                        onChange={(e) => setProductFormData({ 
                          ...productFormData, 
                          images: e.target.value.split(',').map((img) => img.trim()).filter(Boolean) 
                        })}
                        className="w-full bg-[#121212] border border-[#333] px-3 py-2 text-xs rounded text-marble-white outline-none focus:border-gold"
                        placeholder="Image URLs from library"
                      />
                    </div>
                    <div className="flex gap-2 items-center pt-5">
                      <input
                        type="checkbox"
                        id="featured"
                        checked={productFormData.featured}
                        onChange={(e) => setProductFormData({ ...productFormData, featured: e.target.checked })}
                        className="accent-gold h-4 w-4 rounded border-[#333] bg-[#121212]"
                      />
                      <label htmlFor="featured" className="text-xs uppercase tracking-wider text-marble-white cursor-pointer select-none">
                        Featured Showcase
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] text-[#777] tracking-widest uppercase block mb-1">Tags (Comma Separated)</label>
                    <input
                      type="text"
                      value={productFormData.tags}
                      onChange={(e) => setProductFormData({ ...productFormData, tags: e.target.value })}
                      className="w-full bg-[#121212] border border-[#333] px-3 py-2 text-xs rounded text-marble-white outline-none focus:border-gold"
                      placeholder="e.g. gold, durable, countertop"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-gold hover:bg-gold/80 text-jet-black text-xs font-semibold tracking-widest uppercase rounded-full shadow transition-all cursor-pointer mt-2"
                  >
                    Save Product
                  </button>
                </form>
              </div>
            )}
          </div>
        )}

        {/* --- MEDIA LIBRARY TAB --- */}
        {activeTab === 'media' && (
          <div className="flex flex-col gap-6">
            <div className="flex justify-between items-center border-b border-[#222] pb-4">
              <h3 className="font-serif text-3xl tracking-wide uppercase font-light">
                Media Library
              </h3>
              <div className="flex gap-3">
                {/* Custom uploader input */}
                <label className="px-5 py-2 bg-gold hover:bg-gold/80 text-jet-black text-xs font-semibold tracking-widest uppercase rounded-full shadow cursor-pointer transition-all flex items-center gap-1.5 select-none">
                  <Upload className="w-3.5 h-3.5" />
                  Upload Files
                  <input
                    type="file"
                    multiple
                    className="hidden"
                    onChange={handleMediaUpload}
                  />
                </label>
              </div>
            </div>

            {/* Folder layouts and media files grids */}
            <div className="grid grid-cols-12 gap-8">
              {/* Folders block */}
              <div className="col-span-3 bg-[#0c0c0c] border border-white/5 rounded-xl p-4 flex flex-col gap-2 h-[450px]">
                <h4 className="text-[10px] text-[#777] tracking-wider uppercase mb-2">Folders</h4>
                
                {folders.map((folder, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedFolder(folder)}
                    className={`px-3 py-2 rounded text-left text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                      selectedFolder === folder 
                        ? 'bg-gold/10 text-gold border border-gold/30' 
                        : 'text-[#888] hover:text-marble-white hover:bg-white/5'
                    }`}
                  >
                    {folder === '/' ? 'Root /' : folder}
                  </button>
                ))}

                <div className="mt-auto border-t border-[#222] pt-3 flex gap-2">
                  <input
                    type="text"
                    value={newFolderName}
                    onChange={(e) => setNewFolderName(e.target.value)}
                    placeholder="New Folder"
                    className="w-full bg-[#121212] border border-[#333] px-2 py-1 text-[10px] rounded text-marble-white outline-none focus:border-gold"
                  />
                  <button 
                    onClick={() => { if (newFolderName) { setFolders([...folders, `/${newFolderName}`]); setNewFolderName(''); } }}
                    className="p-1.5 border border-gold/20 text-gold rounded hover:bg-gold hover:text-jet-black cursor-pointer"
                  >
                    <FolderPlus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Files list */}
              <div className="col-span-9 bg-[#0c0c0c] border border-white/5 rounded-xl p-6 min-h-[450px]">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {media.filter((m) => m.folder === selectedFolder).map((item, idx) => (
                    <div key={idx} className="relative group rounded border border-[#222] overflow-hidden h-[120px] bg-[#111] shadow-inner">
                      {/* Render preview based on media type */}
                      {item.fileType === 'image' && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img 
                          src={item.url} 
                          alt={item.filename} 
                          className="w-full h-full object-cover"
                        />
                      )}
                      {item.fileType !== 'image' && (
                        <div className="w-full h-full flex flex-col justify-center items-center text-center p-3 text-[#555]">
                          <span className="text-[10px] uppercase font-semibold text-gold">{item.fileType}</span>
                          <span className="text-[8px] mt-1 text-[#888] truncate w-full">{item.filename}</span>
                        </div>
                      )}

                      {/* Hover action bar */}
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(item.url);
                            alert('Image URL copied to clipboard!');
                          }}
                          className="px-2 py-1 bg-gold text-jet-black text-[9px] uppercase tracking-wider font-semibold rounded cursor-pointer"
                        >
                          Copy Link
                        </button>
                        <button
                          onClick={() => handleDeleteMedia(item._id || idx.toString())}
                          className="p-1 bg-red-600 text-white rounded hover:bg-red-500 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {media.filter((m) => m.folder === selectedFolder).length === 0 && (
                    <div className="col-span-4 text-center text-[#555] py-20">
                      No files in folder
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* --- CUSTOMER ENQUIRIES TAB --- */}
        {activeTab === 'enquiries' && (
          <div className="flex flex-col gap-6">
            <div className="flex justify-between items-center border-b border-[#222] pb-4">
              <h3 className="font-serif text-3xl tracking-wide uppercase font-light">
                Customer Enquiries
              </h3>
              <button 
                onClick={handleExportCSV}
                className="px-5 py-2 border border-gold text-gold text-xs font-semibold tracking-widest uppercase rounded-full transition-all cursor-pointer flex items-center gap-1.5 glass"
              >
                <Download className="w-3.5 h-3.5" />
                Export CSV
              </button>
            </div>

            {/* List block */}
            <div className="flex flex-col gap-4">
              {enquiries.map((enq) => (
                <div key={enq._id} className="p-6 rounded-xl glass border border-white/5 flex flex-col md:flex-row justify-between gap-6">
                  <div className="flex-grow">
                    <div className="flex items-center gap-3">
                      <h4 className="font-serif text-base uppercase tracking-wider text-marble-white font-light">
                        {enq.name}
                      </h4>
                      <span className={`px-2 py-0.5 rounded text-[8px] uppercase tracking-widest font-semibold ${
                        enq.status === 'completed' ? 'bg-gold/10 text-gold' : 'bg-yellow-500/10 text-yellow-500'
                      }`}>
                        {enq.status}
                      </span>
                    </div>

                    <div className="text-[10px] text-[#666] uppercase tracking-wider mt-1.5">
                      Phone: <span className="text-marble-white font-medium mr-4">{enq.phone}</span>
                      Email: <span className="text-marble-white font-medium mr-4">{enq.email}</span>
                      Project: <span className="text-gold font-semibold">{enq.projectType}</span>
                    </div>

                    <p className="text-xs text-[#aaa] mt-3 leading-relaxed bg-[#0e0e0e] p-3 rounded border border-white/1">
                      {enq.message}
                    </p>

                    {enq.replied && enq.replyMessage && (
                      <div className="text-xs text-gold/80 mt-3 pl-3 border-l-2 border-gold/50 italic">
                        Reply: "{enq.replyMessage}"
                      </div>
                    )}
                  </div>

                  <div className="flex md:flex-col justify-end items-end gap-3 min-w-[140px] shrink-0">
                    {enq.status === 'pending' && (
                      <button
                        onClick={() => handleUpdateEnquiry(enq._id, 'completed')}
                        className="w-full text-center px-4 py-2 bg-gold hover:bg-gold/80 text-jet-black text-[10px] font-semibold tracking-widest uppercase rounded-full transition-all cursor-pointer"
                      >
                        Mark Completed
                      </button>
                    )}
                    
                    {/* Reply triggers */}
                    {replyEnquiryId === enq._id ? (
                      <div className="w-full flex flex-col gap-2 mt-2">
                        <textarea
                          rows={2}
                          value={replyMessage}
                          onChange={(e) => setReplyMessage(e.target.value)}
                          placeholder="Type reply email..."
                          className="w-full bg-[#121212] border border-[#333] p-2 text-[10px] rounded text-marble-white outline-none focus:border-gold"
                        />
                        <div className="flex gap-1.5">
                          <button
                            onClick={async () => {
                              if (isDevMode) {
                                setEnquiries(enquiries.map(e => e._id === enq._id ? { ...e, replied: true, replyMessage } : e));
                                setReplyEnquiryId(null);
                                return;
                              }
                              try {
                                const res = await fetch(`${API_BASE}/enquiries/${enq._id}`, {
                                  method: 'PUT',
                                  headers: {
                                    'Content-Type': 'application/json',
                                    'Authorization': `Bearer ${token}`
                                  },
                                  body: JSON.stringify({ replied: true, replyMessage, status: 'completed' })
                                });
                                if (res.ok) {
                                  fetchDashboardData(token!);
                                  setReplyEnquiryId(null);
                                }
                              } catch (e) { console.error(e); }
                            }}
                            className="px-3 py-1 bg-gold text-jet-black text-[9px] uppercase tracking-wider font-semibold rounded cursor-pointer"
                          >
                            Send
                          </button>
                          <button 
                            onClick={() => setReplyEnquiryId(null)}
                            className="px-3 py-1 bg-[#222] text-[#888] text-[9px] uppercase tracking-wider rounded cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => { setReplyEnquiryId(enq._id); setReplyMessage(''); }}
                        className="w-full text-center px-4 py-2 border border-white/10 hover:border-gold/30 text-marble-white text-[10px] font-semibold tracking-widest uppercase rounded-full transition-all cursor-pointer glass"
                      >
                        Reply Message
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {enquiries.length === 0 && (
                <div className="text-center py-20 text-[#555] bg-[#0c0c0c] border border-white/5 rounded-xl">
                  No enquiries logged yet
                </div>
              )}
            </div>
          </div>
        )}

        {/* --- SITE SETTINGS TAB --- */}
        {activeTab === 'settings' && (
          <form onSubmit={handleSaveSettings} className="flex flex-col gap-6 max-w-3xl">
            <div className="flex justify-between items-center border-b border-[#222] pb-4">
              <h3 className="font-serif text-3xl tracking-wide uppercase font-light">
                Site Configurations
              </h3>
              <button 
                type="submit"
                className="px-5 py-2 bg-gold hover:bg-gold/80 text-jet-black text-xs font-semibold tracking-widest uppercase rounded-full shadow transition-all cursor-pointer"
              >
                Save Settings
              </button>
            </div>

            {/* Logo Settings */}
            <div className="p-6 rounded-xl glass border border-white/5 flex flex-col gap-4">
              <h4 className="text-xs text-gold tracking-widest uppercase font-semibold">Branding Logo</h4>
              <div>
                <label className="text-[10px] text-[#777] tracking-widest uppercase block mb-1">Branding Logo URL</label>
                <input
                  type="text"
                  value={settings.logo || ''}
                  onChange={(e) => setSettings({ ...settings, logo: e.target.value })}
                  className="w-full bg-[#121212] border border-[#333] px-3 py-2.5 text-xs rounded text-marble-white outline-none focus:border-gold"
                  placeholder="https://...logo.png"
                />
              </div>
            </div>

            {/* Contact Details Settings */}
            <div className="p-6 rounded-xl glass border border-white/5 flex flex-col gap-4">
              <h4 className="text-xs text-gold tracking-widest uppercase font-semibold">Contact & Location Maps</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] text-[#777] tracking-widest uppercase block mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={settings.contact?.phone || ''}
                    onChange={(e) => setSettings({
                      ...settings,
                      contact: { ...settings.contact, phone: e.target.value }
                    })}
                    className="w-full bg-[#121212] border border-[#333] px-3 py-2.5 text-xs rounded text-marble-white outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-[#777] tracking-widest uppercase block mb-1">Email Coordinates</label>
                  <input
                    type="email"
                    value={settings.contact?.email || ''}
                    onChange={(e) => setSettings({
                      ...settings,
                      contact: { ...settings.contact, email: e.target.value }
                    })}
                    className="w-full bg-[#121212] border border-[#333] px-3 py-2.5 text-xs rounded text-marble-white outline-none focus:border-gold"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] text-[#777] tracking-widest uppercase block mb-1">Showroom Address</label>
                <input
                  type="text"
                  value={settings.contact?.address || ''}
                  onChange={(e) => setSettings({
                    ...settings,
                    contact: { ...settings.contact, address: e.target.value }
                  })}
                  className="w-full bg-[#121212] border border-[#333] px-3 py-2.5 text-xs rounded text-marble-white outline-none focus:border-gold"
                />
              </div>

              <div>
                <label className="text-[10px] text-[#777] tracking-widest uppercase block mb-1">Google Maps IFrame URL</label>
                <textarea
                  rows={2}
                  value={settings.contact?.mapIframeUrl || ''}
                  onChange={(e) => setSettings({
                    ...settings,
                    contact: { ...settings.contact, mapIframeUrl: e.target.value }
                  })}
                  className="w-full bg-[#121212] border border-[#333] px-3 py-2 text-xs rounded text-marble-white outline-none focus:border-gold resize-none"
                  placeholder="https://www.google.com/maps/embed..."
                />
              </div>
            </div>

            {/* SEO Settings */}
            <div className="p-6 rounded-xl glass border border-white/5 flex flex-col gap-4">
              <h4 className="text-xs text-gold tracking-widest uppercase font-semibold">Search Engine Optimization (SEO)</h4>
              <div>
                <label className="text-[10px] text-[#777] tracking-widest uppercase block mb-1">Browser Title</label>
                <input
                  type="text"
                  value={settings.seo?.title || ''}
                  onChange={(e) => setSettings({
                    ...settings,
                    seo: { ...settings.seo, title: e.target.value }
                  })}
                  className="w-full bg-[#121212] border border-[#333] px-3 py-2.5 text-xs rounded text-marble-white outline-none focus:border-gold"
                />
              </div>

              <div>
                <label className="text-[10px] text-[#777] tracking-widest uppercase block mb-1">Meta Description</label>
                <textarea
                  rows={2}
                  value={settings.seo?.description || ''}
                  onChange={(e) => setSettings({
                    ...settings,
                    seo: { ...settings.seo, description: e.target.value }
                  })}
                  className="w-full bg-[#121212] border border-[#333] px-3 py-2 text-xs rounded text-marble-white outline-none focus:border-gold resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] text-[#777] tracking-widest uppercase block mb-1">Meta Keywords</label>
                  <input
                    type="text"
                    value={settings.seo?.keywords || ''}
                    onChange={(e) => setSettings({
                      ...settings,
                      seo: { ...settings.seo, keywords: e.target.value }
                    })}
                    className="w-full bg-[#121212] border border-[#333] px-3 py-2.5 text-xs rounded text-marble-white outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-[#777] tracking-widest uppercase block mb-1">Google Analytics ID</label>
                  <input
                    type="text"
                    value={settings.seo?.googleAnalyticsId || ''}
                    onChange={(e) => setSettings({
                      ...settings,
                      seo: { ...settings.seo, googleAnalyticsId: e.target.value }
                    })}
                    className="w-full bg-[#121212] border border-[#333] px-3 py-2.5 text-xs rounded text-marble-white outline-none focus:border-gold"
                  />
                </div>
              </div>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
