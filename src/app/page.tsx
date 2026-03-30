'use client';

import { motion, AnimatePresence, useScroll, useSpring } from "framer-motion";
import { 
  BarChart3, 
  GraduationCap, 
  Users, 
  ShieldCheck, 
  ChevronRight, 
  FileSpreadsheet, 
  Globe, 
  Compass,
  ArrowRight,
  Sparkles,
  Menu,
  X,
  Github,
  Twitter,
  Linkedin,
  Fingerprint,
  LogOut,
  BookOpen,
} from "lucide-react";
import React, { useState, useEffect, useRef } from "react";
import { translations } from "@/lib/translations";
import { LOGO_URL } from "@/lib/constants";
import Image from "next/image";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { placeholderImages } from "@/lib/placeholder-images";
import { useRouter } from "next/navigation";
import { useUser, useFirebase } from '@/firebase';
import { getAuth, signOut } from 'firebase/auth';
import { doc, getDoc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";


const logoImage = placeholderImages.find(p => p.id === 'logo');
const userImages = [
  placeholderImages.find(p => p.id === 'user1'),
  placeholderImages.find(p => p.id === 'user2'),
  placeholderImages.find(p => p.id === 'user3'),
  placeholderImages.find(p => p.id === 'user4'),
];
const eventImage1 = placeholderImages.find(p => p.id === 'event1');
const eventImage2 = placeholderImages.find(p => p.id === 'event2');


export default function Home() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [lang, setLang] = useState<'en' | 'fr'>('en');
  const [isPortalModalOpen, setIsPortalModalOpen] = useState(false);
  const [portalType, setPortalType] = useState<'teacher' | 'parent' | null>(null);
  const [currentDateString, setCurrentDateString] = useState('');
  const [currentYear, setCurrentYear] = useState('');
  const [schoolAlias, setSchoolAlias] = useState('');
  const [isAccessingVault, setIsAccessingVault] = useState(false);
  const router = useRouter();
  const { user, firestore } = useFirebase();
  const { toast } = useToast();


  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    
    // Auto-detect language only once on initial load
    const userLang = navigator.language;
    if (userLang && userLang.toLowerCase().startsWith('fr')) {
      setLang('fr');
    }
    
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    // Update date strings whenever the language changes
    const date = new Date();
    setCurrentDateString(date.toLocaleDateString(lang === 'en' ? 'en-US' : 'fr-FR', { month: 'short', day: 'numeric' }));
    setCurrentYear(date.getFullYear().toString());
  }, [lang]);

  const t = translations[lang];

  const toggleLang = () => setLang(prev => prev === 'en' ? 'fr' : 'en');

  const handleFingerprintClick = (e: React.MouseEvent) => {
    if (e.detail === 4) {
      router.push('/developer/login');
    }
  };
  
  const handleLogout = () => {
    const auth = getAuth();
    signOut(auth);
  };

  const handleAccessVault = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!schoolAlias || !firestore) {
        toast({
            variant: "destructive",
            title: "Error",
            description: "Please enter a school alias.",
        });
        return;
    }
    setIsAccessingVault(true);
    try {
        const schoolDocRef = doc(firestore, 'schools', schoolAlias.toLowerCase());
        const docSnap = await getDoc(schoolDocRef);

        if (docSnap.exists()) {
            router.push(`/school/${schoolAlias.toLowerCase()}`);
        } else {
            toast({
                variant: "destructive",
                title: "School Not Found",
                description: "The alias you entered was not found. Please check the alias and try again. If your school is not yet registered, please use the registration link. For further assistance, contact the developer at +237 679 70 79 61 (WhatsApp available).",
                duration: 9000,
            });
        }
    } catch (error) {
        console.error("Error checking school alias:", error);
        toast({
            variant: "destructive",
            title: "An Error Occurred",
            description: "We couldn't verify the school alias. Please try again later.",
        });
    } finally {
        setIsAccessingVault(false);
    }
  };

  const handlePortalModalOpen = (type: 'teacher' | 'parent') => {
    setPortalType(type);
    setIsPortalModalOpen(true);
  };
  
  const handlePortalAccess = (e: React.FormEvent) => {
    e.preventDefault();
    if (schoolAlias && portalType) {
      router.push(`/school/${schoolAlias.toLowerCase()}/${portalType}/login`);
    }
  };

  const portals = [
    {
      title: t.portals.teacher.title,
      description: t.portals.teacher.description,
      icon: <GraduationCap className="w-8 h-8 text-white" />,
      color: "bg-indigo-600",
      hoverColor: "hover:bg-indigo-700",
      link: "#",
      features: t.portals.teacher.features
    },
    {
      title: t.portals.parent.title,
      description: t.portals.parent.description,
      icon: <Users className="w-8 h-8 text-white" />,
      color: "bg-cyan-600",
      hoverColor: "hover:bg-cyan-700",
      link: "#",
      features: t.portals.parent.features
    }
  ];

  const features = [
    {
      title: t.features.analytics.title,
      description: t.features.analytics.description,
      icon: <BarChart3 className="w-6 h-6" />,
      category: "Admin"
    },
    {
      title: t.features.bilingual.title,
      description: t.features.bilingual.description,
      icon: <Globe className="w-6 h-6" />,
      category: "Parent"
    },
    {
      title: t.features.offline.title,
      description: t.features.offline.description,
      icon: <FileSpreadsheet className="w-6 h-6" />,
      category: "Teacher"
    },
    {
      title: t.features.career.title,
      description: t.features.career.description,
      icon: <Compass className="w-6 h-6" />,
      category: "Student",
      buttonText: t.features.career.button,
      highlight: true
    }
  ];

  const liveEvents = [
      {
        title: t.features.events.items[0].title,
        description: t.features.events.items[0].description,
        image: eventImage1
      },
      {
        title: t.features.events.items[1].title,
        description: t.features.events.items[1].description,
        image: eventImage2
      }
  ]

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-blue-100 overflow-x-hidden">
      {/* Live Status Banner */}
      <div className="bg-blue-600 text-white py-2 px-4 text-center text-[10px] font-black uppercase tracking-[0.2em] relative z-[110]">
        <span className="inline-flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
          {t.features.events.live}: {t.features.events.items[0].title}
        </span>
      </div>

      {/* Scroll Progress Bar */}
      <motion.div 
        className="fixed top-0 left-0 right-0 h-1 bg-blue-600 z-[200] origin-left"
        style={{ scaleX }}
      />

      {/* Background Orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-blue-100/50 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute top-[20%] -right-[10%] w-[30%] h-[30%] bg-indigo-50/50 blur-[100px] rounded-full" />
        <div className="absolute -bottom-[10%] left-[20%] w-[35%] h-[35%] bg-blue-50/50 blur-[110px] rounded-full" />
      </div>

      {/* Navigation */}
      <nav className={`fixed top-0 w-full z-[100] transition-all duration-500 ${scrolled ? "glass py-2 border-b-brand-100" : "bg-transparent py-4"}`}>
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          {/* Left: Logo */}
          <div className="flex items-center gap-3 group cursor-pointer" onClick={() => router.push('/')}>
            <div className="w-12 h-12 rounded-xl overflow-hidden flex items-center justify-center shadow-xl shadow-brand-500/10 group-hover:scale-105 transition-all duration-500">
              {logoImage && <Image src={logoImage.imageUrl} alt="Logo" width={200} height={200} className="w-full h-full object-cover" data-ai-hint={logoImage.imageHint} />}
            </div>
            <div className="flex flex-col -gap-1">
              <span className="text-xl font-black tracking-tighter text-slate-900 leading-none">
                BlingsMock
              </span>
              <span className="text-[8px] font-black tracking-[0.3em] text-brand-600 uppercase leading-none">
                Digital Vaults
              </span>
            </div>
          </div>

          {/* Center: Desktop Nav */}
          <div className="hidden lg:flex flex-1 justify-center items-center gap-4">
            <Button variant="ghost" size="sm" className="font-semibold" onClick={() => handlePortalModalOpen('teacher')}>Teacher</Button>
            <Button variant="ghost" size="sm" className="font-semibold" onClick={() => handlePortalModalOpen('parent')}>Parent</Button>
            <Button variant="outline" size="sm" className="font-semibold rounded-full" onClick={() => router.push('/register-school')}>Register School</Button>
          </div>
          
          {/* Right: Auth State & Lang */}
          <div className="flex items-center justify-end gap-3">
            {user ? (
                <div className="flex items-center gap-3">
                    <div className="text-right">
                        <p className="text-xs font-bold text-slate-800 uppercase">{user.displayName || 'Admin User'}</p>
                        <p className="text-[9px] font-semibold text-slate-400 uppercase">Authenticated</p>
                    </div>
                    <Button variant="ghost" size="icon" className="text-red-500 hover:bg-red-50 hover:text-red-600 w-8 h-8" onClick={handleLogout}>
                      <LogOut className="w-4 h-4"/>
                    </Button>
                </div>
            ) : (
              <div /> 
            )}
             <Button variant="ghost" size="icon" onClick={toggleLang} className="text-slate-500 hover:bg-slate-100 w-9 h-9">
              <Globe className="w-5 h-5"/>
            </Button>
             <div className="lg:hidden">
                <button className="p-2 text-slate-600 hover:text-blue-600" onClick={() => setIsMenuOpen(!isMenuOpen)}>
                    {isMenuOpen ? <X /> : <Menu />}
                </button>
             </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 z-[90] bg-white pt-24 px-6 lg:hidden"
          >
            <div className="flex flex-col gap-6 text-center text-lg font-bold text-slate-900">
              <button onClick={() => { handlePortalModalOpen('teacher'); setIsMenuOpen(false); }}>Teacher Portal</button>
              <button onClick={() => { handlePortalModalOpen('parent'); setIsMenuOpen(false); }}>Parent Portal</button>
              <button onClick={() => { router.push('/register-school'); setIsMenuOpen(false); }}>Register School</button>
              <button onClick={toggleLang} className="text-base mt-4">{lang === 'en' ? 'Passer au Français' : 'Switch to English'}</button>
              {user && (
                 <button onClick={handleLogout} className="w-full py-3 rounded-2xl bg-red-600 text-white mt-4 shadow-lg">
                    {lang === 'en' ? 'Logout' : 'Déconnexion'}
                  </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-56 lg:pb-40 overflow-hidden">
        {/* Background Decorative Elements */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full pointer-events-none overflow-hidden">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-brand-200/30 blur-[120px] rounded-full animate-pulse" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-200/20 blur-[120px] rounded-full" />
          
          {/* Grid Pattern Overlay */}
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.03] mix-blend-overlay" />
        </div>

        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="inline-flex items-center gap-3 px-5 py-2.5 rounded-2xl glass border-brand-100 text-brand-700 text-[10px] font-black tracking-[0.25em] uppercase mb-10 shadow-lg shadow-brand-500/5"
            >
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-brand-600"></span>
              </span>
              {t.hero.badge}
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="text-4xl lg:text-6xl font-black tracking-tight leading-[0.95] mb-10 text-slate-900 uppercase"
            >
              {t.hero.title1} <br />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-brand-600 via-indigo-600 to-brand-400">
                {t.hero.title2}
              </span>
            </motion.h1>

            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.8 }}
              className="max-w-2xl mx-auto text-xl lg:text-2xl text-slate-500 font-medium leading-relaxed mb-14"
            >
              {t.hero.description}
            </motion.p>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.8 }}
              className="flex flex-col sm:flex-row justify-center gap-6"
            >
              <button className="group relative px-10 py-5 bg-brand-600 text-white font-black text-lg rounded-2xl overflow-hidden transition-all hover:scale-105 active:scale-95 shadow-2xl shadow-brand-600/30">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                <span className="relative z-10 flex items-center gap-3">
                  {t.hero.demo} <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </span>
              </button>
              <button className="btn-secondary px-10 py-5 text-lg font-black shadow-xl shadow-slate-200/50">
                {t.hero.explore}
              </button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Portal Selection - Artistic Cards */}
      <section className="py-32 px-6 bg-white relative">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-black tracking-tight mb-6 text-slate-900 uppercase leading-none">
              {lang === 'en' ? 'Access Portals' : 'Accéder aux Portails'}
            </h2>
            <div className="flex items-center justify-center gap-3 text-brand-600 font-black text-xs tracking-widest uppercase">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-brand-600"></span>
              </span>
              {t.features.events.live}: {t.features.events.items[0].title}
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            {/* Admin portal card is defined separately in prompt */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0, duration: 0.8 }}
              className="group relative p-10 rounded-[3rem] bg-slate-50 border border-slate-100 overflow-hidden hover:bg-white hover:shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] transition-all duration-500"
            >
              <div className={`absolute top-0 right-0 w-40 h-40 bg-rose-600 blur-[100px] opacity-10 group-hover:opacity-25 transition-opacity duration-700`} />
              
              <div className="relative z-10">
                <div className={`w-20 h-20 bg-rose-600 rounded-[2rem] flex items-center justify-center mb-10 shadow-2xl shadow-brand-500/20 group-hover:scale-110 transition-transform duration-500`}>
                  <ShieldCheck className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-4xl font-black mb-6 text-slate-900 leading-tight">{t.portals.admin.title}</h3>
                <p className="text-slate-500 mb-10 text-lg leading-relaxed font-medium">
                  {t.portals.admin.description}
                </p>
                
                <ul className="space-y-4">
                  {t.portals.admin.features.map((f, i) => (
                    <li key={i} className="flex items-center gap-3 text-base font-bold text-slate-700">
                      <div className="w-2 h-2 rounded-full bg-brand-500 shadow-[0_0_10px_rgba(14,145,233,0.5)]" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
            {portals.map((portal, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: (idx + 1) * 0.1, duration: 0.8 }}
                className="group relative p-10 rounded-[3rem] bg-slate-50 border border-slate-100 overflow-hidden hover:bg-white hover:shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] transition-all duration-500"
              >
                <div className={`absolute top-0 right-0 w-40 h-40 ${portal.color} blur-[100px] opacity-10 group-hover:opacity-25 transition-opacity duration-700`} />
                
                <div className="relative z-10">
                  <div className={`w-20 h-20 ${portal.color} rounded-[2rem] flex items-center justify-center mb-10 shadow-2xl shadow-brand-500/20 group-hover:scale-110 transition-transform duration-500`}>
                    {portal.icon}
                  </div>
                  <h3 className="text-4xl font-black mb-6 text-slate-900 leading-tight">{portal.title}</h3>
                  <p className="text-slate-500 mb-10 text-lg leading-relaxed font-medium">
                    {portal.description}
                  </p>
                  
                  <ul className="space-y-4">
                    {portal.features.map((f, i) => (
                      <li key={i} className="flex items-center gap-3 text-base font-bold text-slate-700">
                        <div className="w-2 h-2 rounded-full bg-brand-500 shadow-[0_0_10px_rgba(14,145,233,0.5)]" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Bento Grid Features */}
      <section className="py-32 px-6 bg-slate-50/50 relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-brand-200 to-transparent" />
        
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="mb-16 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-50 border border-brand-100 text-brand-600 text-[10px] font-black tracking-widest uppercase mb-6">
              <Sparkles className="w-3 h-3" />
              {lang === 'en' ? 'Powerful Features' : 'Fonctionnalités Puissantes'}
            </div>
            <h2 className="text-4xl lg:text-5xl font-black tracking-tight mb-6 text-slate-900 uppercase">
              {t.features.sectionTitle}
            </h2>
            <p className="text-slate-500 font-medium text-lg max-w-2xl mx-auto italic">
              {t.features.sectionSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Large Card */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="md:col-span-2 lg:row-span-2 p-12 rounded-[3.5rem] bg-brand-600 relative overflow-hidden group shadow-2xl shadow-brand-500/20"
            >
              <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:24px_24px]" />
              <div className="absolute bottom-0 right-0 w-96 h-96 bg-white/10 blur-[80px] rounded-full translate-x-1/3 translate-y-1/3 group-hover:scale-125 transition-transform duration-1000" />
              
              <div className="relative z-10 h-full flex flex-col justify-between text-white">
                <div>
                  <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mb-10 backdrop-blur-xl border border-white/30 shadow-xl">
                    <BarChart3 className="w-9 h-9" />
                  </div>
                  <h3 className="text-5xl font-black mb-6 leading-tight">{t.features.monitoring.title}</h3>
                  <p className="text-white/80 text-xl leading-relaxed font-medium max-w-md">
                    {t.features.monitoring.description}
                  </p>
                </div>
                <div className="mt-16 flex items-center gap-6">
                  <div className="flex -space-x-4">
                    {userImages.map((img, i) => (
                      img && 
                      <div key={i} className="w-12 h-12 rounded-full border-4 border-brand-600 bg-white/20 backdrop-blur-md flex items-center justify-center overflow-hidden">
                        <Image src={img.imageUrl} alt={`User ${i+1}`} width={100} height={100} className="w-full h-full object-cover" data-ai-hint={img.imageHint} />
                      </div>
                    ))}
                  </div>
                  <span className="text-sm font-black tracking-widest uppercase text-white/70">{t.features.monitoring.trustedBy}</span>
                </div>
              </div>
            </motion.div>

            {/* Small Cards */}
            {features.map((feature: any, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className={`p-10 rounded-[3rem] border transition-all duration-500 flex flex-col h-full group ${
                  feature.highlight 
                    ? "bg-slate-900 text-white border-slate-800 shadow-2xl shadow-slate-900/20" 
                    : "bg-white border-brand-50 hover:border-brand-200 hover:shadow-2xl hover:shadow-brand-500/5"
                }`}
              >
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-8 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3 ${
                  feature.highlight ? "bg-brand-500 shadow-[0_0_20px_rgba(14,145,233,0.4)]" : "bg-brand-50 text-brand-600"
                }`}>
                  {feature.icon}
                </div>
                <h4 className={`text-2xl font-black mb-4 ${feature.highlight ? "text-white" : "text-slate-900"}`}>{feature.title}</h4>
                <p className={`text-base leading-relaxed font-medium mb-8 flex-grow ${feature.highlight ? "text-white/70" : "text-slate-500"}`}>
                  {feature.description}
                </p>
                {feature.buttonText && (
                  <button className={`mt-auto py-4 px-6 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-300 ${
                    feature.highlight 
                      ? "bg-white text-slate-900 hover:bg-brand-50" 
                      : "bg-brand-600 text-white hover:bg-brand-700 shadow-lg shadow-brand-500/20"
                  }`}>
                    {feature.buttonText}
                  </button>
                )}
              </motion.div>
            ))}

            {/* Wide Card */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="md:col-span-2 p-12 rounded-[3.5rem] bg-white border border-brand-50 flex flex-col md:flex-row gap-10 items-center shadow-xl hover:shadow-2xl hover:shadow-brand-500/5 transition-all duration-500"
            >
              <div className="flex-1 text-left">
                <div className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-emerald-600 text-[10px] font-black tracking-widest uppercase mb-4">
                  {lang === 'en' ? 'Automated' : 'Automatisé'}
                </div>
                <h3 className="text-4xl font-black mb-6 text-slate-900">{t.features.broadsheets.title}</h3>
                <p className="text-slate-500 text-lg leading-relaxed font-medium">
                  {t.features.broadsheets.description}
                </p>
              </div>
              <div className="w-full md:w-64 h-48 bg-brand-50 rounded-[2.5rem] border border-brand-100 flex items-center justify-center relative overflow-hidden group">
                <div className="absolute inset-0 bg-brand-100/50 scale-0 group-hover:scale-100 transition-transform duration-500 rounded-full" />
                <FileSpreadsheet className="w-16 h-16 text-brand-600 relative z-10 group-hover:scale-110 transition-transform duration-500" />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Live Mock Updates Section */}
      <section className="py-32 px-6 bg-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="mb-16 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-rose-50 border border-rose-100 text-rose-600 text-[10px] font-black tracking-widest uppercase mb-6">
              <div className="w-2 h-2 rounded-full bg-rose-600 animate-pulse" />
              {t.features.events.live}
            </div>
            <h2 className="text-4xl lg:text-5xl font-black tracking-tight mb-6 text-slate-900 uppercase">
              {t.features.events.sectionTitle}
            </h2>
            <p className="text-slate-500 font-medium text-lg italic">
              {t.features.events.sectionSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {liveEvents.map((event, idx) => (
              event.image &&
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1, duration: 0.6 }}
                className={`group relative rounded-[3.5rem] overflow-hidden bg-white border border-slate-100 shadow-xl hover:shadow-[0_30px_60px_-15px_rgba(14,145,233,0.15)] transition-all duration-700 ${
                  idx === 0 ? "lg:col-span-2 lg:row-span-1" : ""
                }`}
              >
                <div className={`overflow-hidden relative ${idx === 0 ? "aspect-[21/9]" : "aspect-[4/5]"}`}>
                  <Image 
                    src={event.image.imageUrl}
                    alt={event.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-1000"
                    data-ai-hint={event.image.imageHint}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity duration-500" />
                </div>
                
                <div className="absolute bottom-0 left-0 right-0 p-10 text-white">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="px-3 py-1 rounded-full bg-brand-500 text-[10px] font-black tracking-widest uppercase">
                      {t.features.events.live}
                    </div>
                    <span className="text-[10px] font-black tracking-widest uppercase text-white/50">
                      {currentDateString}
                    </span>
                  </div>
                  <h4 className="text-3xl font-black mb-4 leading-tight group-hover:text-brand-400 transition-colors duration-300">{event.title}</h4>
                  <p className="text-white/70 text-base line-clamp-2 font-medium leading-relaxed">
                    {event.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Registration / Access Card */}
      <section className="py-32 px-6 relative overflow-hidden bg-slate-50/30">
        <div className="absolute inset-0 opacity-5 pointer-events-none bg-[radial-gradient(#0e91e9_1px,transparent_1px)] [background-size:32px_32px]" />
        
        <div className="max-w-4xl mx-auto relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="p-12 lg:p-20 rounded-[4rem] bg-white text-slate-900 text-center shadow-2xl shadow-brand-500/10 border border-brand-50 relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-brand-400 via-brand-600 to-brand-400" />
            
            <div className="inline-flex p-5 bg-brand-50 rounded-[2rem] mb-10 shadow-inner">
              <ShieldCheck className="w-10 h-10 text-brand-600" />
            </div>
            
            <h2 className="text-3xl lg:text-5xl font-black tracking-tight mb-8 uppercase leading-tight">
              {t.registration.title}
            </h2>
            
            <div className="text-slate-500 text-lg mb-12 max-w-2xl mx-auto font-medium space-y-2 italic">
              {t.registration.subtitle.map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
            
            <form className="max-w-md mx-auto" onSubmit={handleAccessVault}>
              <div className="relative mb-6 group">
                <input 
                  type="text" 
                  placeholder={t.registration.placeholder}
                  value={schoolAlias}
                  onChange={(e) => setSchoolAlias(e.target.value)}
                  className="w-full px-8 py-6 rounded-[2rem] bg-slate-50 border-2 border-slate-100 focus:border-brand-500 focus:bg-white outline-none transition-all font-mono text-xl text-center uppercase tracking-[0.2em] text-slate-900 placeholder:text-slate-300 shadow-inner"
                />
                <div className="absolute inset-0 rounded-[2rem] border-2 border-brand-500/0 group-focus-within:border-brand-500/20 pointer-events-none transition-all" />
              </div>
              
              <button type="submit" className="w-full py-6 rounded-[2rem] bg-slate-900 text-white font-black text-xl hover:bg-brand-600 transition-all duration-500 shadow-2xl shadow-slate-900/20 active:scale-95 uppercase tracking-widest" disabled={isAccessingVault}>
                {isAccessingVault ? 'Verifying...' : t.registration.button}
              </button>
              
              <motion.p 
                whileHover={{ x: 5 }}
                onClick={() => router.push('/register-school')}
                className="mt-8 text-sm font-black text-brand-600 cursor-pointer hover:text-brand-700 transition-colors uppercase tracking-widest flex items-center justify-center gap-2"
              >
                {t.registration.link}
                <ArrowRight className="w-4 h-4" />
              </motion.p>
            </form>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-brand-100 bg-white relative overflow-hidden">
        <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-brand-400 via-brand-600 to-brand-400" />
        
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-12 mb-12">
            <div className="lg:col-span-2">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-[0.75rem] overflow-hidden flex items-center justify-center shadow-lg shadow-brand-500/10">
                  {logoImage && <Image src={logoImage.imageUrl} alt="Logo" width={200} height={200} className="w-full h-full object-cover" data-ai-hint={logoImage.imageHint} />}
                </div>
                <span className="text-2xl font-black tracking-tighter text-slate-900">
                  Blings<span className="text-brand-600">Mock</span>
                </span>
              </div>
              <p className="text-slate-500 text-sm max-w-md leading-relaxed font-medium italic">
                {t.footer.description}
              </p>
              
              <div className="flex gap-4 mt-6">
                <motion.a href="#" whileHover={{ y: -3 }} className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 hover:text-brand-600 hover:border-brand-100 hover:bg-brand-50 transition-all duration-300">
                  <span className="sr-only">Twitter</span>
                  <Twitter className="w-5 h-5" />
                </motion.a>
                <motion.a href="#" whileHover={{ y: -3 }} className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 hover:text-brand-600 hover:border-brand-100 hover:bg-brand-50 transition-all duration-300">
                  <span className="sr-only">GitHub</span>
                  <Github className="w-5 h-5" />
                </motion.a>
                <motion.a href="#" whileHover={{ y: -3 }} className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 hover:text-brand-600 hover:border-brand-100 hover:bg-brand-50 transition-all duration-300">
                  <span className="sr-only">LinkedIn</span>
                  <Linkedin className="w-5 h-5" />
                </motion.a>
              </div>
            </div>
            
            <div>
              <h5 className="font-black mb-4 text-slate-900 uppercase tracking-[0.2em] text-[10px]">{t.footer.portals}</h5>
              <ul className="space-y-3 text-xs font-bold text-slate-500">
                <li><a href="#" className="hover:text-brand-600 transition-colors flex items-center gap-2 group"><div className="w-1 h-1 rounded-full bg-brand-200 group-hover:bg-brand-600 transition-colors" />{t.footer.admin}</a></li>
                <li><a href="#" className="hover:text-brand-600 transition-colors flex items-center gap-2 group"><div className="w-1 h-1 rounded-full bg-brand-200 group-hover:bg-brand-600 transition-colors" />{t.footer.teacher}</a></li>
                <li><a href="#" className="hover:text-brand-600 transition-colors flex items-center gap-2 group"><div className="w-1 h-1 rounded-full bg-brand-200 group-hover:bg-brand-600 transition-colors" />{t.footer.parent}</a></li>
                <li><a href="#" className="hover:text-brand-600 transition-colors flex items-center gap-2 group"><div className="w-1 h-1 rounded-full bg-brand-200 group-hover:bg-brand-600 transition-colors" />{t.footer.career}</a></li>
              </ul>
            </div>
            
            <div>
              <h5 className="font-black mb-4 text-slate-900 uppercase tracking-[0.2em] text-[10px]">{t.footer.company}</h5>
              <ul className="space-y-3 text-xs font-bold text-slate-500">
                <li><a href="#" className="hover:text-brand-600 transition-colors flex items-center gap-2 group"><div className="w-1 h-1 rounded-full bg-brand-200 group-hover:bg-brand-600 transition-colors" />{t.footer.about}</a></li>
                <li><a href="#" className="hover:text-brand-600 transition-colors flex items-center gap-2 group"><div className="w-1 h-1 rounded-full bg-brand-200 group-hover:bg-brand-600 transition-colors" />{t.footer.privacy}</a></li>
                <li><a href="#" className="hover:text-brand-600 transition-colors flex items-center gap-2 group"><div className="w-1 h-1 rounded-full bg-brand-200 group-hover:bg-brand-600 transition-colors" />{t.footer.terms}</a></li>
                <li><a href="#" className="hover:text-brand-600 transition-colors flex items-center gap-2 group"><div className="w-1 h-1 rounded-full bg-brand-200 group-hover:bg-brand-600 transition-colors" />{t.footer.support}</a></li>
              </ul>
            </div>
          </div>
          
          <div className="flex flex-col md:flex-row justify-between items-center gap-6 pt-8 border-t border-slate-100 text-[9px] font-black text-slate-400 tracking-[0.3em] uppercase">
            <div className="flex items-center gap-3">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
              © {currentYear} BlingsMock Vaults. {t.footer.rights}
            </div>
            <div onClick={handleFingerprintClick} className="cursor-pointer" title="Dev Login (4 clicks)">
              <Fingerprint className="w-6 h-6 text-slate-300 hover:text-brand-600 transition-colors"/>
            </div>
            <div className="flex flex-wrap justify-center gap-8">
              <span className="hover:text-brand-600 transition-colors cursor-default">{t.footer.bilingual}</span>
              <span className="hover:text-brand-600 transition-colors cursor-default">{t.footer.encryption}</span>
              <span className="hover:text-brand-600 transition-colors cursor-default">{t.footer.ai}</span>
            </div>
          </div>
        </div>
      </footer>

      <Dialog open={isPortalModalOpen} onOpenChange={setIsPortalModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="capitalize">{portalType} Portal Access</DialogTitle>
            <DialogDescription>
              Enter the school's alias to proceed to the login page.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handlePortalAccess} className="space-y-4">
            <div>
              <Label htmlFor="portal-school-alias" className="sr-only">
                School Alias
              </Label>
              <Input
                id="portal-school-alias"
                value={schoolAlias}
                onChange={(e) => setSchoolAlias(e.target.value)}
                placeholder="e.g., ghs_buea"
                className="w-full uppercase"
                autoCapitalize="none"
                autoCorrect="off"
              />
            </div>
            <Button type="submit" className="w-full">Go to Portal</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
