"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Activity, TrendingUp, TrendingDown, Sparkles, Zap } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { motion } from "framer-motion";

interface InventoryStats {
  bloodType: string;
  totalUnits: number;
  availableUnits: number;
  availableQuantityMl: number;
  reservedUnits: number;
  expiringSoon: number;
}

export default function AdminDashboard() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [inventory, setInventory] = useState<InventoryStats[]>([]);
  const [loading, setLoading] = useState(true);

  // Redirect if not authenticated
  useEffect(() => {
    if (!isPending && !session?.user) {
      router.push("/login?redirect=/admin");
    }
  }, [session, isPending, router]);

  useEffect(() => {
    if (session?.user) {
      fetchInventory();
    }
  }, [session]);

  // Show loading while checking auth
  if (isPending) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-background to-blue-50 dark:from-purple-950/20 dark:via-background dark:to-blue-950/20 flex items-center justify-center">
        <div className="text-center">
          <Activity className="h-12 w-12 text-purple-600 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Don't render if not authenticated
  if (!session?.user) {
    return null;
  }

  const fetchInventory = async () => {
    try {
      const res = await fetch("/api/inventory/stats");
      const data = await res.json();
      setInventory(data);
    } catch (error) {
      console.error("Failed to fetch inventory:", error);
    } finally {
      setLoading(false);
    }
  };

  const lowStockItems = inventory.filter((item) => item.availableUnits < 5);
  const expiringItems = inventory.filter((item) => item.expiringSoon > 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-background to-blue-50 dark:from-purple-950/20 dark:via-background dark:to-blue-950/20">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 90, 0],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute -top-40 -right-40 w-80 h-80 bg-purple-300/20 dark:bg-purple-600/10 rounded-full blur-3xl"
        />
        <motion.div
          animate={{
            scale: [1.2, 1, 1.2],
            rotate: [0, -90, 0],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-300/20 dark:bg-blue-600/10 rounded-full blur-3xl"
        />
      </div>

      <div className="container mx-auto px-4 py-8 relative">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-2">
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              className="p-3 rounded-2xl bg-gradient-to-br from-purple-600 to-blue-600 shadow-lg"
            >
              <Activity className="h-8 w-8 text-white" />
            </motion.div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Admin Dashboard
              </h1>
              <p className="text-muted-foreground">Monitor blood inventory and manage the system</p>
            </div>
          </div>
        </motion.div>

        {/* Alerts */}
        {(lowStockItems.length > 0 || expiringItems.length > 0) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            {lowStockItems.length > 0 && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-gradient-to-br from-red-50 to-pink-50 dark:from-red-950/20 dark:to-pink-950/20 border-2 border-red-200 dark:border-red-900 rounded-2xl p-6 backdrop-blur-sm shadow-xl hover:shadow-2xl transition-all"
              >
                <div className="flex items-start gap-4">
                  <motion.div
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="p-3 rounded-xl bg-red-500/20"
                  >
                    <AlertCircle className="h-6 w-6 text-red-600" />
                  </motion.div>
                  <div className="flex-1">
                    <h3 className="font-bold text-lg text-red-900 dark:text-red-100 mb-2 flex items-center gap-2">
                      <Zap className="h-5 w-5" />
                      Low Stock Alert
                    </h3>
                    <p className="text-sm text-red-800 dark:text-red-200 mb-3">
                      {lowStockItems.length} blood type(s) have low inventory levels
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {lowStockItems.map((item, index) => (
                        <motion.span
                          key={item.bloodType}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: index * 0.1 }}
                          className="px-3 py-1.5 bg-red-100 dark:bg-red-900/50 text-red-900 dark:text-red-100 text-sm font-semibold rounded-lg border border-red-300 dark:border-red-700"
                        >
                          {item.bloodType}: {item.availableUnits} units
                        </motion.span>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {expiringItems.length > 0 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-950/20 dark:to-orange-950/20 border-2 border-yellow-200 dark:border-yellow-900 rounded-2xl p-6 backdrop-blur-sm shadow-xl hover:shadow-2xl transition-all"
              >
                <div className="flex items-start gap-4">
                  <motion.div
                    animate={{ rotate: [0, 10, -10, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="p-3 rounded-xl bg-yellow-500/20"
                  >
                    <AlertCircle className="h-6 w-6 text-yellow-600" />
                  </motion.div>
                  <div className="flex-1">
                    <h3 className="font-bold text-lg text-yellow-900 dark:text-yellow-100 mb-2 flex items-center gap-2">
                      <Sparkles className="h-5 w-5" />
                      Expiring Soon
                    </h3>
                    <p className="text-sm text-yellow-800 dark:text-yellow-200 mb-3">
                      {expiringItems.reduce((acc, item) => acc + item.expiringSoon, 0)} unit(s)
                      expiring within 7 days
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {expiringItems.map((item, index) => (
                        <motion.span
                          key={item.bloodType}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: index * 0.1 }}
                          className="px-3 py-1.5 bg-yellow-100 dark:bg-yellow-900/50 text-yellow-900 dark:text-yellow-100 text-sm font-semibold rounded-lg border border-yellow-300 dark:border-yellow-700"
                        >
                          {item.bloodType}: {item.expiringSoon} units
                        </motion.span>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        )}

        {/* Inventory Grid */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-6 flex items-center gap-3">
            <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              Blood Inventory
            </span>
          </h2>
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="bg-card/50 backdrop-blur-sm border border-border rounded-2xl p-6 animate-pulse">
                  <div className="h-6 bg-muted rounded w-16 mb-4"></div>
                  <div className="h-4 bg-muted rounded w-24 mb-2"></div>
                  <div className="h-4 bg-muted rounded w-20"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {inventory.map((item, index) => (
                <motion.div
                  key={item.bloodType}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <BloodTypeCard data={item} />
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-white/70 to-white/50 dark:from-gray-800/70 dark:to-gray-800/50 backdrop-blur-xl border border-white/20 dark:border-gray-700/50 rounded-3xl p-8 shadow-2xl"
        >
          <h2 className="text-3xl font-bold mb-6 bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
            Quick Stats
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <StatBox
              label="Total Available Units"
              value={inventory.reduce((acc, item) => acc + item.availableUnits, 0)}
              icon={Activity}
              gradient="from-blue-500 to-cyan-500"
            />
            <StatBox
              label="Reserved Units"
              value={inventory.reduce((acc, item) => acc + item.reservedUnits, 0)}
              icon={TrendingUp}
              gradient="from-purple-500 to-pink-500"
            />
            <StatBox
              label="Total Inventory"
              value={inventory.reduce((acc, item) => acc + item.totalUnits, 0)}
              icon={Activity}
              gradient="from-orange-500 to-red-500"
            />
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function BloodTypeCard({ data }: { data: InventoryStats }) {
  const isLowStock = data.availableUnits < 5;
  const hasExpiring = data.expiringSoon > 0;

  const gradients = {
    'O+': 'from-red-500 to-pink-500',
    'O-': 'from-red-600 to-rose-600',
    'A+': 'from-blue-500 to-indigo-500',
    'A-': 'from-blue-600 to-purple-600',
    'B+': 'from-green-500 to-emerald-500',
    'B-': 'from-green-600 to-teal-600',
    'AB+': 'from-purple-500 to-pink-500',
    'AB-': 'from-purple-600 to-fuchsia-600',
  };

  return (
    <motion.div
      whileHover={{ scale: 1.05, y: -5 }}
      className={`relative overflow-hidden rounded-2xl p-6 backdrop-blur-xl border-2 shadow-xl hover:shadow-2xl transition-all ${
        isLowStock
          ? "border-red-500 bg-gradient-to-br from-red-50/80 to-pink-50/80 dark:from-red-950/30 dark:to-pink-950/30"
          : hasExpiring
          ? "border-yellow-500 bg-gradient-to-br from-yellow-50/80 to-orange-50/80 dark:from-yellow-950/30 dark:to-orange-950/30"
          : "border-white/20 dark:border-gray-700/50 bg-gradient-to-br from-white/70 to-white/50 dark:from-gray-800/70 dark:to-gray-800/50"
      }`}
    >
      {/* Background Decoration */}
      <div className={`absolute -top-10 -right-10 w-32 h-32 bg-gradient-to-br ${gradients[data.bloodType as keyof typeof gradients]} opacity-10 rounded-full blur-2xl`} />
      
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <motion.h3
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200 }}
            className={`text-3xl font-black bg-gradient-to-br ${gradients[data.bloodType as keyof typeof gradients]} bg-clip-text text-transparent`}
          >
            {data.bloodType}
          </motion.h3>
          {isLowStock && (
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
            >
              <AlertCircle className="h-6 w-6 text-red-600" />
            </motion.div>
          )}
          {hasExpiring && !isLowStock && (
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <AlertCircle className="h-6 w-6 text-yellow-600" />
            </motion.div>
          )}
        </div>
        <div className="space-y-3">
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Available</p>
            <p className="text-2xl font-bold text-foreground">
              {data.availableUnits} units
            </p>
            <p className="text-xs text-muted-foreground">
              {(data.availableQuantityMl / 1000).toFixed(1)}L
            </p>
          </div>
          {data.reservedUnits > 0 && (
            <div className="pt-2 border-t border-border/50">
              <p className="text-xs font-medium text-muted-foreground">Reserved</p>
              <p className="text-lg font-semibold text-foreground">{data.reservedUnits} units</p>
            </div>
          )}
          {data.expiringSoon > 0 && (
            <div className="pt-2 border-t border-yellow-200 dark:border-yellow-800">
              <p className="text-sm font-semibold text-yellow-600 dark:text-yellow-400 flex items-center gap-1">
                <Sparkles className="h-4 w-4" />
                {data.expiringSoon} expiring soon
              </p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function StatBox({ label, value, icon: Icon, gradient }: any) {
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      className="flex items-center gap-4 p-4 rounded-2xl bg-gradient-to-br from-white/50 to-white/30 dark:from-gray-700/50 dark:to-gray-700/30 border border-white/20 dark:border-gray-600/30"
    >
      <motion.div
        animate={{ rotate: [0, 360] }}
        transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
        className={`p-4 rounded-xl bg-gradient-to-br ${gradient} shadow-lg`}
      >
        <Icon className="h-8 w-8 text-white" />
      </motion.div>
      <div>
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <motion.p
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 200 }}
          className="text-3xl font-black text-foreground"
        >
          {value}
        </motion.p>
      </div>
    </motion.div>
  );
}