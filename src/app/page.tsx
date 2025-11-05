"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Droplet, Users, Activity, FileText, AlertCircle, MapPin, Navigation, Phone, Mail, Heart, CheckCircle, Sparkles, TrendingUp, ArrowRight, Zap, Shield, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import { motion, useAnimation, useScroll, useTransform } from "framer-motion";

interface Stats {
  totalDonors: number;
  activeDonors: number;
  totalInventory: number;
  availableUnits: number;
  pendingRequests: number;
  criticalRequests: number;
  lowStockTypes: number;
  bloodTypesCount: number;
}

interface Donor {
  _id: string;
  name: string;
  email: string;
  phone: string;
  bloodType: string;
  address: string;
  latitude?: number;
  longitude?: number;
  city?: string;
  status: string;
  totalDonations: number;
}

export default function Home() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const { scrollYProgress } = useScroll();
  const opacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.2], [1, 0.8]);
  
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isPending && session?.user) {
      fetchStats();
    }
  }, [session, isPending]);

  const fetchStats = async () => {
    try {
      const [donorsRes, inventoryRes, requestsRes] = await Promise.all([
        fetch("/api/donors?limit=100"),
        fetch("/api/inventory/stats"),
        fetch("/api/requests?limit=100"),
      ]);

      const donors = await donorsRes.json();
      const inventory = await inventoryRes.json();
      const requests = await requestsRes.json();

      const activeDonors = donors.filter((d: any) => d.status === "active").length;
      const totalInventory = inventory.reduce((acc: number, item: any) => acc + item.totalUnits, 0);
      const availableUnits = inventory.reduce((acc: number, item: any) => acc + item.availableUnits, 0);
      const pendingRequests = requests.filter((r: any) => r.status === "pending").length;
      const criticalRequests = requests.filter((r: any) => r.urgency === "critical" && r.status === "pending").length;
      const lowStockTypes = inventory.filter((item: any) => item.availableUnits < 5).length;
      const bloodTypesCount = inventory.length;

      setStats({
        totalDonors: donors.length,
        activeDonors,
        totalInventory,
        availableUnits,
        pendingRequests,
        criticalRequests,
        lowStockTypes,
        bloodTypesCount,
      });
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    } finally {
      setLoading(false);
    }
  };

  if (isPending) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          >
            <Activity className="h-12 w-12 text-red-600 mx-auto mb-4" />
          </motion.div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="min-h-screen bg-background overflow-hidden relative">
        {/* Enhanced Animated Background with Floating Blood Drops */}
        <div className="fixed inset-0 -z-10">
          <div className="absolute inset-0 bg-gradient-to-br from-red-50 via-white to-pink-50 dark:from-gray-900 dark:via-black dark:to-red-950/30" />
          
          {/* Animated gradient orbs */}
          <motion.div 
            className="absolute top-0 left-1/4 w-96 h-96 bg-red-400/20 dark:bg-red-600/10 rounded-full blur-3xl"
            animate={{ 
              scale: [1, 1.2, 1],
              x: [0, 50, 0],
              y: [0, 30, 0]
            }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div 
            className="absolute bottom-0 right-1/4 w-96 h-96 bg-pink-400/20 dark:bg-pink-600/10 rounded-full blur-3xl"
            animate={{ 
              scale: [1, 1.3, 1],
              x: [0, -30, 0],
              y: [0, -50, 0]
            }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          />
          <motion.div 
            className="absolute top-1/2 left-1/2 w-96 h-96 bg-red-300/15 dark:bg-red-500/5 rounded-full blur-3xl"
            animate={{ 
              scale: [1, 1.4, 1],
              rotate: [0, 180, 360]
            }}
            transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
          />
          
          {/* Floating blood drops */}
          {[...Array(12)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
              }}
              animate={{
                y: [0, -30, 0],
                x: [0, Math.random() * 20 - 10, 0],
                opacity: [0.3, 0.6, 0.3],
                scale: [1, 1.2, 1],
              }}
              transition={{
                duration: 3 + Math.random() * 2,
                repeat: Infinity,
                delay: Math.random() * 2,
                ease: "easeInOut"
              }}
            >
              <Droplet className="h-4 w-4 text-red-400/30 dark:text-red-600/20" />
            </motion.div>
          ))}
        </div>

        {/* Enhanced Hero Section */}
        <section className="relative py-32 md:py-40 overflow-hidden">
          <div className="container mx-auto px-4">
            <motion.div
              style={{ opacity, scale }}
              className="max-w-5xl mx-auto text-center"
            >
              {/* Animated Blood Drop Logo */}
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ 
                  type: "spring", 
                  stiffness: 200, 
                  damping: 15,
                  delay: 0.2 
                }}
                className="flex justify-center mb-8"
              >
                <div className="relative">
                  <motion.div 
                    className="absolute inset-0 bg-red-500/30 blur-3xl rounded-full"
                    animate={{ 
                      scale: [1, 1.3, 1],
                      opacity: [0.3, 0.5, 0.3]
                    }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                  <Droplet className="h-32 w-32 text-red-600 relative z-10 drop-shadow-2xl filter" fill="currentColor" />
                  
                  {/* Orbiting particles */}
                  {[...Array(3)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="absolute top-1/2 left-1/2"
                      animate={{
                        rotate: [0, 360],
                      }}
                      transition={{
                        duration: 3,
                        repeat: Infinity,
                        ease: "linear",
                        delay: i * 1
                      }}
                    >
                      <motion.div
                        className="w-3 h-3 bg-red-400 rounded-full"
                        style={{
                          x: Math.cos((i * 2 * Math.PI) / 3) * 60,
                          y: Math.sin((i * 2 * Math.PI) / 3) * 60,
                        }}
                        animate={{
                          scale: [1, 1.5, 1],
                          opacity: [0.5, 1, 0.5]
                        }}
                        transition={{
                          duration: 1.5,
                          repeat: Infinity,
                          delay: i * 0.5
                        }}
                      />
                    </motion.div>
                  ))}
                </div>
              </motion.div>
              
              {/* Animated Title with Gradient */}
              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.8 }}
                className="text-6xl md:text-8xl font-extrabold mb-8 relative"
              >
                <motion.span
                  className="bg-gradient-to-r from-red-600 via-pink-500 to-red-600 bg-clip-text text-transparent bg-[length:200%_auto]"
                  animate={{
                    backgroundPosition: ["0% center", "200% center", "0% center"],
                  }}
                  transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
                >
                  Blood Bank
                </motion.span>
                <br />
                <motion.span
                  className="bg-gradient-to-r from-pink-500 via-red-600 to-pink-500 bg-clip-text text-transparent bg-[length:200%_auto]"
                  animate={{
                    backgroundPosition: ["200% center", "0% center", "200% center"],
                  }}
                  transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
                >
                  Management
                </motion.span>
              </motion.h1>
              
              {/* Animated Subtitle */}
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.8 }}
                className="text-xl md:text-3xl text-muted-foreground mb-4 font-light max-w-3xl mx-auto leading-relaxed"
              >
                Efficiently manage blood donations, inventory, and requests to{" "}
                <motion.span 
                  className="text-red-600 font-semibold inline-block"
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  save lives
                </motion.span>
                {" "}with cutting-edge technology
              </motion.p>
              
              {/* Feature badges */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8, duration: 0.6 }}
                className="flex flex-wrap gap-3 justify-center mb-12"
              >
                {[
                  { icon: Zap, text: "Real-time Tracking" },
                  { icon: Shield, text: "Secure & Reliable" },
                  { icon: Clock, text: "24/7 Available" }
                ].map((badge, i) => (
                  <motion.div
                    key={i}
                    whileHover={{ scale: 1.1, y: -2 }}
                    className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-red-200 dark:border-red-800 shadow-lg"
                  >
                    <badge.icon className="h-4 w-4 text-red-600" />
                    <span className="text-sm font-medium text-foreground">{badge.text}</span>
                  </motion.div>
                ))}
              </motion.div>
              
              {/* Enhanced CTA Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1, duration: 0.6 }}
                className="flex flex-col sm:flex-row gap-6 justify-center"
              >
                <Link href="/login">
                  <motion.div
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Button size="lg" className="relative group bg-gradient-to-r from-red-600 via-red-500 to-pink-600 hover:from-red-700 hover:via-red-600 hover:to-pink-700 text-white px-10 py-7 text-lg font-semibold shadow-2xl shadow-red-500/50 hover:shadow-red-600/60 transition-all overflow-hidden">
                      <motion.div
                        className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0"
                        animate={{ x: ["-100%", "200%"] }}
                        transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
                      />
                      <Users className="mr-2 h-6 w-6 relative z-10" />
                      <span className="relative z-10">Get Started - Login</span>
                      <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform relative z-10" />
                    </Button>
                  </motion.div>
                </Link>
                <Link href="/register">
                  <motion.div
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Button size="lg" variant="outline" className="px-10 py-7 text-lg font-semibold border-3 border-red-600 dark:border-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 hover:border-red-700 transition-all shadow-xl">
                      <Sparkles className="mr-2 h-6 w-6" />
                      Create Account
                    </Button>
                  </motion.div>
                </Link>
              </motion.div>
            </motion.div>
          </div>
          
          {/* Decorative bottom wave */}
          <div className="absolute bottom-0 left-0 right-0">
            <svg viewBox="0 0 1440 120" className="w-full h-24 text-muted/10 dark:text-muted/5">
              <motion.path
                fill="currentColor"
                d="M0,64L48,69.3C96,75,192,85,288,80C384,75,480,53,576,48C672,43,768,53,864,58.7C960,64,1056,64,1152,58.7C1248,53,1344,43,1392,37.3L1440,32L1440,120L1392,120C1344,120,1248,120,1152,120C1056,120,960,120,864,120C768,120,672,120,576,120C480,120,384,120,288,120C192,120,96,120,48,120L0,120Z"
                animate={{ d: [
                  "M0,64L48,69.3C96,75,192,85,288,80C384,75,480,53,576,48C672,43,768,53,864,58.7C960,64,1056,64,1152,58.7C1248,53,1344,43,1392,37.3L1440,32L1440,120L1392,120C1344,120,1248,120,1152,120C1056,120,960,120,864,120C768,120,672,120,576,120C480,120,384,120,288,120C192,120,96,120,48,120L0,120Z",
                  "M0,32L48,42.7C96,53,192,75,288,80C384,85,480,75,576,64C672,53,768,43,864,42.7C960,43,1056,53,1152,58.7C1248,64,1344,64,1392,64L1440,64L1440,120L1392,120C1344,120,1248,120,1152,120C1056,120,960,120,864,120C768,120,672,120,576,120C480,120,384,120,288,120C192,120,96,120,48,120L0,120Z"
                ] }}
                transition={{ duration: 6, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
              />
            </svg>
          </div>
        </section>

        {/* Enhanced Features Section with 3D Cards */}
        <section className="py-24 relative">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <motion.div
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
                transition={{ type: "spring", stiffness: 200 }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 mb-4"
              >
                <Sparkles className="h-4 w-4" />
                <span className="text-sm font-semibold">Powerful Features</span>
              </motion.div>
              <h2 className="text-5xl font-bold mb-4 text-foreground">
                Everything You Need
              </h2>
              <p className="text-center text-muted-foreground text-xl max-w-2xl mx-auto">
                Comprehensive tools to manage blood donations efficiently and save lives
              </p>
            </motion.div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
              {[
                { 
                  icon: Activity, 
                  title: "Admin Dashboard", 
                  description: "Monitor inventory and view real-time analytics with powerful insights", 
                  gradient: "from-blue-500 via-blue-400 to-cyan-500",
                  delay: 0
                },
                { 
                  icon: Users, 
                  title: "Donor Management", 
                  description: "Register and manage donor profiles efficiently with ease", 
                  gradient: "from-purple-500 via-purple-400 to-pink-500",
                  delay: 0.1
                },
                { 
                  icon: MapPin, 
                  title: "Find Donors", 
                  description: "Locate nearby donors using GPS technology instantly", 
                  gradient: "from-green-500 via-green-400 to-emerald-500",
                  delay: 0.2
                },
                { 
                  icon: FileText, 
                  title: "Blood Requests", 
                  description: "Process and fulfill blood requests quickly and securely", 
                  gradient: "from-orange-500 via-red-500 to-red-600",
                  delay: 0.3
                },
              ].map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 50, rotateX: -15 }}
                  whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                  viewport={{ once: true }}
                  transition={{ 
                    delay: feature.delay, 
                    duration: 0.6,
                    type: "spring",
                    stiffness: 100
                  }}
                  style={{ perspective: 1000 }}
                >
                  <EnhancedFeatureCard {...feature} />
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Blood Donation Tips Section - Enhanced */}
        <section className="py-24 relative overflow-hidden">
          {/* Background decoration */}
          <div className="absolute inset-0 bg-gradient-to-b from-red-50/50 via-pink-50/30 to-background dark:from-red-950/10 dark:via-pink-950/5 dark:to-background" />
          
          <div className="container mx-auto px-4 relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <motion.div
                animate={{ 
                  scale: [1, 1.1, 1],
                  rotate: [0, 5, -5, 0]
                }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                <Heart className="h-16 w-16 text-red-600 mx-auto mb-6 drop-shadow-lg" fill="currentColor" />
              </motion.div>
              <h2 className="text-5xl font-bold text-foreground mb-4">
                Blood Donation Tips
              </h2>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                Prepare yourself for a safe and successful blood donation experience with our comprehensive guide
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
              {[
                { icon: CheckCircle, color: "green", title: "Before Donation", items: ["Get plenty of sleep (7-8 hours)", "Eat a healthy meal 2-3 hours before", "Drink plenty of water (16 oz)", "Avoid fatty foods before donating", "Bring a valid ID"] },
                { icon: Activity, color: "blue", title: "During Donation", items: ["Relax and breathe normally", "Inform staff if you feel unwell", "Keep your arm straight", "The process takes 8-10 minutes", "Stay calm and comfortable"] },
                { icon: Heart, color: "purple", title: "After Donation", items: ["Rest for 10-15 minutes", "Drink extra fluids for 24 hours", "Avoid heavy lifting for 4-5 hours", "Eat iron-rich foods", "Keep the bandage on for 4 hours"] },
                { icon: AlertCircle, color: "red", title: "Important Requirements", items: ["Age: 18-65 years old", "Weight: At least 50 kg (110 lbs)", "Wait 56 days between donations", "Be in good health", "No recent illness or medication"] },
                { icon: Droplet, color: "orange", title: "Health Benefits", items: ["Free health screening", "Reduces iron overload", "Stimulates blood cell production", "May reduce heart disease risk", "Helps save up to 3 lives"] },
                { icon: FileText, color: "yellow", title: "What to Avoid", items: ["Don't donate on an empty stomach", "Avoid alcohol 24 hours before", "No smoking 2 hours before", "Don't exercise heavily after", "Avoid aspirin 48 hours before"] },
              ].map((tip, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.8, y: 30 }}
                  whileInView={{ opacity: 1, scale: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1, duration: 0.5, type: "spring" }}
                >
                  <EnhancedTipCard {...tip} />
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Enhanced CTA Section */}
        <section className="py-32 relative overflow-hidden">
          <div className="absolute inset-0">
            <div className="absolute inset-0 bg-gradient-to-r from-red-600/90 via-pink-600/90 to-red-600/90 backdrop-blur-sm" />
            <motion.div
              className="absolute inset-0"
              animate={{
                backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
              }}
              transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
              style={{
                backgroundImage: "radial-gradient(circle at center, rgba(255,255,255,0.1) 0%, transparent 70%)",
                backgroundSize: "200% 200%"
              }}
            />
          </div>
          
          <div className="container mx-auto px-4 relative z-10">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="max-w-4xl mx-auto text-center"
            >
              <motion.div
                animate={{ 
                  y: [0, -15, 0],
                  rotate: [0, 10, -10, 0]
                }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              >
                <TrendingUp className="h-20 w-20 text-white mx-auto mb-8 drop-shadow-2xl" />
              </motion.div>
              
              <h2 className="text-5xl md:text-6xl font-extrabold mb-6 text-white drop-shadow-lg">
                Ready to Make a Difference?
              </h2>
              <p className="text-2xl text-white/90 mb-12 drop-shadow">
                Join our blood bank management system and help save lives today. Every donation counts!
              </p>
              
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Link href="/register">
                  <Button size="lg" className="bg-white text-red-600 hover:bg-gray-100 px-12 py-8 text-xl font-bold shadow-2xl hover:shadow-white/50 transition-all group">
                    <Heart className="mr-3 h-7 w-7 group-hover:scale-110 transition-transform" />
                    Register Now
                    <motion.span
                      className="ml-2"
                      animate={{ x: [0, 5, 0] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    >
                      →
                    </motion.span>
                  </Button>
                </Link>
              </motion.div>
              
              <motion.p
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.5 }}
                className="mt-8 text-white/80 text-sm"
              >
                Join thousands of donors making a difference every day
              </motion.p>
            </motion.div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Animated Background for Authenticated View */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-red-50 via-background to-pink-50 dark:from-red-950/10 dark:via-background dark:to-pink-950/10" />
        <div className="absolute top-20 right-20 w-72 h-72 bg-red-200/20 dark:bg-red-600/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 left-20 w-72 h-72 bg-pink-200/20 dark:bg-pink-600/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1.5s' }} />
      </div>

      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl mx-auto text-center"
          >
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
              className="flex justify-center mb-6"
            >
              <div className="relative">
                <div className="absolute inset-0 bg-red-500/20 blur-xl rounded-full animate-pulse" />
                <Droplet className="h-16 w-16 text-red-600 relative z-10" />
              </div>
            </motion.div>
            
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-red-600 via-pink-600 to-red-600 bg-clip-text text-transparent"
            >
              Blood Bank Management System
            </motion.h1>
            
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="text-xl text-muted-foreground mb-8"
            >
              Efficiently manage blood donations, inventory, and requests to save lives
            </motion.p>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Link href="/donor">
                <Button size="lg" className="bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 text-white shadow-lg hover:shadow-xl transition-all hover:scale-105">
                  <Users className="mr-2 h-5 w-5" />
                  Register as Donor
                </Button>
              </Link>
              <Link href="/find-donors">
                <Button size="lg" variant="outline" className="border-2 hover:bg-accent hover:scale-105 transition-all">
                  <MapPin className="mr-2 h-5 w-5" />
                  Find Donors Near You
                </Button>
              </Link>
              <Link href="/requests">
                <Button size="lg" variant="outline" className="border-2 hover:bg-accent hover:scale-105 transition-all">
                  <FileText className="mr-2 h-5 w-5" />
                  Request Blood
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section with Animations */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl font-bold text-center mb-12 text-foreground">
              System Overview
            </h2>
          </motion.div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="bg-card/50 backdrop-blur-sm border border-border rounded-lg p-6 animate-pulse">
                  <div className="h-4 bg-muted rounded w-24 mb-4"></div>
                  <div className="h-8 bg-muted rounded w-16"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Link href="/donor">
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0, duration: 0.4 }}
                  whileHover={{ scale: 1.05, y: -5 }}
                  className="cursor-pointer"
                >
                  <StatCard icon={Users} label="Total Donors" value={stats?.totalDonors || 0} color="blue" />
                </motion.div>
              </Link>
              <Link href="/donor">
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.1, duration: 0.4 }}
                  whileHover={{ scale: 1.05, y: -5 }}
                  className="cursor-pointer"
                >
                  <StatCard icon={Users} label="Active Donors" value={stats?.activeDonors || 0} color="green" />
                </motion.div>
              </Link>
              <Link href="/admin">
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2, duration: 0.4 }}
                  whileHover={{ scale: 1.05, y: -5 }}
                  className="cursor-pointer"
                >
                  <StatCard icon={Activity} label="Total Blood Units" value={stats?.totalInventory || 0} color="purple" />
                </motion.div>
              </Link>
              <Link href="/admin">
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3, duration: 0.4 }}
                  whileHover={{ scale: 1.05, y: -5 }}
                  className="cursor-pointer"
                >
                  <StatCard icon={Activity} label="Available Units" value={stats?.availableUnits || 0} color="indigo" />
                </motion.div>
              </Link>
              <Link href="/requests">
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.4, duration: 0.4 }}
                  whileHover={{ scale: 1.05, y: -5 }}
                  className="cursor-pointer"
                >
                  <StatCard icon={FileText} label="Pending Requests" value={stats?.pendingRequests || 0} color="yellow" />
                </motion.div>
              </Link>
              <Link href="/requests">
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.5, duration: 0.4 }}
                  whileHover={{ scale: 1.05, y: -5 }}
                  className="cursor-pointer"
                >
                  <StatCard icon={AlertCircle} label="Critical Requests" value={stats?.criticalRequests || 0} color="red" />
                </motion.div>
              </Link>
              <Link href="/admin">
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.6, duration: 0.4 }}
                  whileHover={{ scale: 1.05, y: -5 }}
                  className="cursor-pointer"
                >
                  <StatCard icon={AlertCircle} label="Low Stock Types" value={stats?.lowStockTypes || 0} color="orange" />
                </motion.div>
              </Link>
              <Link href="/admin">
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.7, duration: 0.4 }}
                  whileHover={{ scale: 1.05, y: -5 }}
                  className="cursor-pointer"
                >
                  <StatCard icon={Droplet} label="Blood Types" value={stats?.bloodTypesCount || 0} color="pink" />
                </motion.div>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Quick Links */}
      <section className="py-16 bg-muted/30 backdrop-blur-sm">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl font-bold text-center mb-12 text-foreground">
              Quick Access
            </h2>
          </motion.div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {[
              { href: "/admin", icon: Activity, title: "Admin Dashboard", description: "Manage inventory and view analytics" },
              { href: "/donor", icon: Users, title: "Donor Management", description: "View and manage donor profiles" },
              { href: "/find-donors", icon: MapPin, title: "Find Donors", description: "Locate donors by location on map" },
              { href: "/requests", icon: FileText, title: "Blood Requests", description: "Process and fulfill blood requests" },
            ].map((link, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.4 }}
              >
                <QuickLinkCard {...link} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Blood Donation Tips Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <Heart className="h-12 w-12 text-red-600 mx-auto mb-4 animate-pulse" />
            <h2 className="text-3xl font-bold text-foreground mb-4">
              Blood Donation Tips
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Prepare yourself for a safe and successful blood donation experience
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {[
              { icon: CheckCircle, color: "green", title: "Before Donation", items: ["Get plenty of sleep (7-8 hours)", "Eat a healthy meal 2-3 hours before", "Drink plenty of water (16 oz)", "Avoid fatty foods before donating", "Bring a valid ID"] },
              { icon: Activity, color: "blue", title: "During Donation", items: ["Relax and breathe normally", "Inform staff if you feel unwell", "Keep your arm straight", "The process takes 8-10 minutes", "Stay calm and comfortable"] },
              { icon: Heart, color: "purple", title: "After Donation", items: ["Rest for 10-15 minutes", "Drink extra fluids for 24 hours", "Avoid heavy lifting for 4-5 hours", "Eat iron-rich foods", "Keep the bandage on for 4 hours"] },
              { icon: AlertCircle, color: "red", title: "Important Requirements", items: ["Age: 18-65 years old", "Weight: At least 50 kg (110 lbs)", "Wait 56 days between donations", "Be in good health", "No recent illness or medication"] },
              { icon: Droplet, color: "orange", title: "Health Benefits", items: ["Free health screening", "Reduces iron overload", "Stimulates blood cell production", "May reduce heart disease risk", "Helps save up to 3 lives"] },
              { icon: FileText, color: "yellow", title: "What to Avoid", items: ["Don't donate on an empty stomach", "Avoid alcohol 24 hours before", "No smoking 2 hours before", "Don't exercise heavily after", "Avoid aspirin 48 hours before"] },
            ].map((tip, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.4 }}
              >
                <TipCard {...tip} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function EnhancedFeatureCard({ icon: Icon, title, description, gradient }: any) {
  return (
    <motion.div
      whileHover={{ 
        y: -10,
        rotateY: 5,
        rotateX: 5,
        scale: 1.02
      }}
      className="relative bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-2 border-gray-200 dark:border-gray-800 rounded-2xl p-8 text-center hover:shadow-2xl hover:shadow-red-500/20 transition-all group overflow-hidden h-full"
      style={{ 
        transformStyle: "preserve-3d",
        perspective: 1000
      }}
    >
      {/* Gradient overlay on hover */}
      <motion.div
        className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-5 transition-opacity rounded-2xl`}
        whileHover={{ scale: 1.1 }}
      />
      
      {/* Animated icon */}
      <motion.div
        whileHover={{ rotate: [0, -10, 10, 0], scale: 1.1 }}
        transition={{ duration: 0.5 }}
        className={`inline-flex p-5 rounded-2xl bg-gradient-to-br ${gradient} text-white mb-6 shadow-xl group-hover:shadow-2xl transition-all relative z-10`}
      >
        <Icon className="h-10 w-10" />
      </motion.div>
      
      <h3 className="text-xl font-bold text-foreground mb-3 relative z-10">
        {title}
      </h3>
      <p className="text-muted-foreground leading-relaxed relative z-10">
        {description}
      </p>
      
      {/* Corner accent */}
      <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-br ${gradient} opacity-10 rounded-bl-full`} />
    </motion.div>
  );
}

function EnhancedTipCard({ icon: Icon, color, title, items }: any) {
  const colorClasses: any = {
    green: { 
      bg: "bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/30", 
      text: "text-green-600 dark:text-green-400", 
      border: "border-green-300 dark:border-green-700",
      iconBg: "bg-green-500"
    },
    blue: { 
      bg: "bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/30 dark:to-cyan-950/30", 
      text: "text-blue-600 dark:text-blue-400", 
      border: "border-blue-300 dark:border-blue-700",
      iconBg: "bg-blue-500"
    },
    purple: { 
      bg: "bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/30 dark:to-pink-950/30", 
      text: "text-purple-600 dark:text-purple-400", 
      border: "border-purple-300 dark:border-purple-700",
      iconBg: "bg-purple-500"
    },
    red: { 
      bg: "bg-gradient-to-br from-red-50 to-rose-50 dark:from-red-950/30 dark:to-rose-950/30", 
      text: "text-red-600 dark:text-red-400", 
      border: "border-red-300 dark:border-red-700",
      iconBg: "bg-red-500"
    },
    orange: { 
      bg: "bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-950/30 dark:to-amber-950/30", 
      text: "text-orange-600 dark:text-orange-400", 
      border: "border-orange-300 dark:border-orange-700",
      iconBg: "bg-orange-500"
    },
    yellow: { 
      bg: "bg-gradient-to-br from-yellow-50 to-amber-50 dark:from-yellow-950/30 dark:to-amber-950/30", 
      text: "text-yellow-600 dark:text-yellow-400", 
      border: "border-yellow-300 dark:border-yellow-700",
      iconBg: "bg-yellow-500"
    },
  };

  return (
    <motion.div
      whileHover={{ 
        scale: 1.03, 
        y: -8,
        rotateY: 2
      }}
      className={`p-8 rounded-2xl ${colorClasses[color].bg} border-2 ${colorClasses[color].border} hover:shadow-2xl transition-all h-full backdrop-blur-sm relative overflow-hidden group`}
      style={{ transformStyle: "preserve-3d" }}
    >
      {/* Animated background pattern */}
      <motion.div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
        style={{
          backgroundImage: "radial-gradient(circle at 50% 50%, rgba(255,255,255,0.1) 0%, transparent 50%)",
          backgroundSize: "30px 30px"
        }}
      />
      
      <div className="flex items-start gap-4 relative z-10">
        <motion.div
          whileHover={{ rotate: 360, scale: 1.1 }}
          transition={{ duration: 0.6 }}
          className={`p-3 rounded-xl ${colorClasses[color].iconBg} shadow-lg flex-shrink-0`}
        >
          <Icon className="h-7 w-7 text-white" />
        </motion.div>
        <div>
          <h3 className="font-bold text-xl text-foreground mb-4">{title}</h3>
          <ul className="text-sm text-muted-foreground space-y-2">
            {items.map((item: string, idx: number) => (
              <motion.li
                key={idx}
                initial={{ opacity: 0, x: -10 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="flex items-start gap-2"
              >
                <span className={`${colorClasses[color].text} font-bold mt-0.5`}>•</span>
                <span>{item}</span>
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </motion.div>
  );
}

function FeatureCard({ icon: Icon, title, description, gradient }: any) {
  return (
    <motion.div
      whileHover={{ scale: 1.05, y: -5 }}
      className="bg-card/50 backdrop-blur-sm border-2 border-border rounded-xl p-6 text-center hover:shadow-2xl transition-all relative overflow-hidden group"
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-10 transition-opacity`} />
      <div className={`inline-flex p-4 rounded-xl bg-gradient-to-br ${gradient} text-white mb-4 shadow-lg relative z-10`}>
        <Icon className="h-8 w-8" />
      </div>
      <h3 className="text-lg font-semibold text-foreground mb-2 relative z-10">{title}</h3>
      <p className="text-muted-foreground relative z-10">{description}</p>
    </motion.div>
  );
}

function TipCard({ icon: Icon, color, title, items }: any) {
  const colorClasses: any = {
    green: { bg: "bg-green-100 dark:bg-green-900/20", text: "text-green-600", border: "border-green-200 dark:border-green-800" },
    blue: { bg: "bg-blue-100 dark:bg-blue-900/20", text: "text-blue-600", border: "border-blue-200 dark:border-blue-800" },
    purple: { bg: "bg-purple-100 dark:bg-purple-900/20", text: "text-purple-600", border: "border-purple-200 dark:border-purple-800" },
    red: { bg: "bg-red-100 dark:bg-red-900/20", text: "text-red-600", border: "border-red-200 dark:border-red-800" },
    orange: { bg: "bg-orange-100 dark:bg-orange-900/20", text: "text-orange-600", border: "border-orange-200 dark:border-orange-800" },
    yellow: { bg: "bg-yellow-100 dark:bg-yellow-900/20", text: "text-yellow-600", border: "border-yellow-200 dark:border-yellow-800" },
  };

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -5 }}
      className={`p-6 rounded-xl bg-card/50 backdrop-blur-sm border-2 ${colorClasses[color].border} hover:shadow-xl transition-all`}
    >
      <div className="flex items-start gap-4">
        <div className={`p-2 rounded-lg ${colorClasses[color].bg}`}>
          <Icon className={`h-6 w-6 ${colorClasses[color].text}`} />
        </div>
        <div>
          <h3 className="font-semibold text-foreground mb-2">{title}</h3>
          <ul className="text-sm text-muted-foreground space-y-1">
            {items.map((item: string, idx: number) => (
              <li key={idx}>• {item}</li>
            ))}
          </ul>
        </div>
      </div>
    </motion.div>
  );
}

function StatCard({ icon: Icon, label, value, color }: any) {
  const colorClasses: any = {
    blue: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    green: "bg-green-500/10 text-green-600 dark:text-green-400",
    purple: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
    indigo: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
    yellow: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400",
    red: "bg-red-500/10 text-red-600 dark:text-red-400",
    orange: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
    pink: "bg-pink-500/10 text-pink-600 dark:text-pink-400",
  };

  return (
    <motion.div
      whileHover={{ scale: 1.05, y: -5 }}
      className="bg-card/50 backdrop-blur-sm border-2 border-border rounded-xl p-6 hover:shadow-2xl transition-all"
    >
      <div className={`inline-flex p-3 rounded-xl mb-4 ${colorClasses[color]}`}>
        <Icon className="h-6 w-6" />
      </div>
      <p className="text-sm text-muted-foreground mb-1">{label}</p>
      <motion.p
        initial={{ opacity: 0, scale: 0.5 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ type: "spring", stiffness: 200, damping: 10 }}
        className="text-3xl font-bold text-foreground"
      >
        {value}
      </motion.p>
    </motion.div>
  );
}

function QuickLinkCard({ href, icon: Icon, title, description }: any) {
  return (
    <Link href={href}>
      <motion.div
        whileHover={{ scale: 1.05, y: -5 }}
        className="bg-card/50 backdrop-blur-sm border-2 border-border rounded-xl p-6 hover:shadow-2xl hover:border-red-500 transition-all group cursor-pointer"
      >
        <div className="flex items-center gap-4 mb-3">
          <div className="p-3 rounded-xl bg-gradient-to-br from-red-600 to-pink-600 text-white group-hover:shadow-lg transition-all">
            <Icon className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">{title}</h3>
        </div>
        <p className="text-muted-foreground">{description}</p>
      </motion.div>
    </Link>
  );
}