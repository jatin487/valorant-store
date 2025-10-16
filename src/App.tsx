import { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ProductSection } from './components/ProductSection';
import { ShoppingCartDrawer } from './components/ShoppingCartDrawer';
import { AuthDialog, type SignUpData } from './components/AuthDialog';
import { ProfileDialog, type UserProfile } from './components/ProfileDialog';
import type { Product } from './components/ProductCard';
import { Toaster } from './components/ui/sonner';
import { toast } from 'sonner@2.0.3';
import { createClient } from './utils/supabase/client';
import { projectId, publicAnonKey } from './utils/supabase/info';

interface CartItem extends Product {
  quantity: number;
}

// Mock data for gun skins
const gunSkins: Product[] = [
  {
    id: 'gs1',
    name: 'Phantom - Elderflame',
    price: 89.99,
    image: 'https://images.unsplash.com/photo-1595854866399-6a4807ad33ea?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkcmFnb24lMjBmaXJlJTIwZmFudGFzeXxlbnwxfHx8fDE3NjAyNTIyOTJ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    rarity: 'Ultra',
    category: 'skin',
    description: 'Legendary dragon-themed skin with fiery animations',
  },
  {
    id: 'gs2',
    name: 'Vandal - Reaver',
    price: 74.99,
    image: 'https://images.unsplash.com/photo-1642193079078-b41d37a00b92?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwdXJwbGUlMjBuZW9uJTIwd2VhcG9ufGVufDF8fHx8MTc2MDI1MjI5MXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    rarity: 'Exclusive',
    category: 'skin',
    description: 'Dark and mysterious skin with purple accents',
  },
  {
    id: 'gs3',
    name: 'Operator - Ion',
    price: 64.99,
    image: 'https://images.unsplash.com/photo-1584971390889-3aff7603e088?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxndW4lMjB3ZWFwb24lMjByaWZsZXxlbnwxfHx8fDE3NjAyNTIyOTB8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    rarity: 'Deluxe',
    category: 'skin',
    description: 'Sleek sci-fi design with energy effects',
  },
  {
    id: 'gs4',
    name: 'Sheriff - Singularity',
    price: 49.99,
    image: 'https://images.unsplash.com/photo-1503490837623-f01e6aed83d4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzcGFjZSUyMGNvc21pYyUyMGdhbGF4eXxlbnwxfHx8fDE3NjAyNTAyMDl8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    rarity: 'Premium',
    category: 'skin',
    description: 'Futuristic skin with cosmic animations',
  },
  {
    id: 'gs5',
    name: 'Ghost - Sovereign',
    price: 54.99,
    image: 'https://images.unsplash.com/photo-1639160740003-96a146ff24f2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnb2xkZW4lMjB3ZWFwb24lMjBsdXh1cnl8ZW58MXx8fHwxNzYwMjUyMjkxfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    rarity: 'Deluxe',
    category: 'skin',
    description: 'Royal gold and white themed weapon',
  },
  {
    id: 'gs6',
    name: 'Spectre - Prime',
    price: 69.99,
    image: 'https://images.unsplash.com/photo-1639160740003-96a146ff24f2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnb2xkZW4lMjB3ZWFwb24lMjBsdXh1cnl8ZW58MXx8fHwxNzYwMjUyMjkxfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    rarity: 'Exclusive',
    category: 'skin',
    description: 'Premium golden finish with kill effects',
  },
  {
    id: 'gs7',
    name: 'Ares - Nebula',
    price: 44.99,
    image: 'https://images.unsplash.com/photo-1503490837623-f01e6aed83d4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzcGFjZSUyMGNvc21pYyUyMGdhbGF4eXxlbnwxfHx8fDE3NjAyNTAyMDl8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    rarity: 'Premium',
    category: 'skin',
    description: 'Space-themed skin with stellar animations',
  },
  {
    id: 'gs8',
    name: 'Odin - Glitchpop',
    price: 79.99,
    image: 'https://images.unsplash.com/photo-1618902345120-77758161d808?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjeWJlcnB1bmslMjBuZW9uJTIwbGlnaHRzfGVufDF8fHx8MTc2MDI1MjI5Mnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    rarity: 'Ultra',
    category: 'skin',
    description: 'Cyberpunk neon design with digital effects',
  },
];

// Mock data for premium IDs
const premiumIds: Product[] = [
  {
    id: 'id1',
    name: 'Radiant Account - S8',
    price: 299.99,
    image: 'https://images.unsplash.com/photo-1710161468204-9a92f533d7d6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnYW1pbmclMjByYW5rJTIwYmFkZ2V8ZW58MXx8fHwxNzYwMjUyMjkzfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    rarity: 'Ultra',
    category: 'id',
    description: 'Top-tier Radiant ranked account with exclusive skins',
  },
  {
    id: 'id2',
    name: 'Immortal Account - S8',
    price: 199.99,
    image: 'https://images.unsplash.com/photo-1710161468204-9a92f533d7d6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnYW1pbmclMjByYW5rJTIwYmFkZ2V8ZW58MXx8fHwxNzYwMjUyMjkzfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    rarity: 'Exclusive',
    category: 'id',
    description: 'High rank Immortal account with premium battlepass',
  },
  {
    id: 'id3',
    name: 'Diamond Account - S8',
    price: 129.99,
    image: 'https://images.unsplash.com/photo-1710161468204-9a92f533d7d6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnYW1pbmclMjByYW5rJTIwYmFkZ2V8ZW58MXx8fHwxNzYwMjUyMjkzfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    rarity: 'Deluxe',
    category: 'id',
    description: 'Diamond ranked account with multiple agents unlocked',
  },
  {
    id: 'id4',
    name: 'Platinum Account - S8',
    price: 89.99,
    image: 'https://images.unsplash.com/photo-1710161468204-9a92f533d7d6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnYW1pbmclMjByYW5rJTIwYmFkZ2V8ZW58MXx8fHwxNzYwMjUyMjkzfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    rarity: 'Premium',
    category: 'id',
    description: 'Platinum account ready for competitive play',
  },
];

// Mock data for VP points
const vpPoints: Product[] = [
  {
    id: 'vp1',
    name: '11000 VP + Bonus',
    price: 99.99,
    image: 'https://images.unsplash.com/photo-1727169704133-edcd725619e1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjdXJyZW5jeSUyMGNvaW5zJTIwbW9uZXl8ZW58MXx8fHwxNzYwMjUyMjkzfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    rarity: 'Ultra',
    category: 'vp',
    description: 'Maximum VP bundle with bonus points included',
  },
  {
    id: 'vp2',
    name: '5350 VP + Bonus',
    price: 49.99,
    image: 'https://images.unsplash.com/photo-1727169704133-edcd725619e1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjdXJyZW5jeSUyMGNvaW5zJTIwbW9uZXl8ZW58MXx8fHwxNzYwMjUyMjkzfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    rarity: 'Exclusive',
    category: 'vp',
    description: 'Popular VP bundle for multiple skins',
  },
  {
    id: 'vp3',
    name: '2650 VP + Bonus',
    price: 24.99,
    image: 'https://images.unsplash.com/photo-1727169704133-edcd725619e1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjdXJyZW5jeSUyMGNvaW5zJTIwbW9uZXl8ZW58MXx8fHwxNzYwMjUyMjkzfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    rarity: 'Deluxe',
    category: 'vp',
    description: 'Great value VP bundle for premium items',
  },
  {
    id: 'vp4',
    name: '1375 VP + Bonus',
    price: 14.99,
    image: 'https://images.unsplash.com/photo-1727169704133-edcd725619e1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjdXJyZW5jeSUyMGNvaW5zJTIwbW9uZXl8ZW58MXx8fHwxNzYwMjUyMjkzfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    rarity: 'Premium',
    category: 'vp',
    description: 'Starter VP bundle for your collection',
  },
  {
    id: 'vp5',
    name: '475 VP',
    price: 4.99,
    image: 'https://images.unsplash.com/photo-1727169704133-edcd725619e1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjdXJyZW5jeSUyMGNvaW5zJTIwbW9uZXl8ZW58MXx8fHwxNzYwMjUyMjkzfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    rarity: 'Premium',
    category: 'vp',
    description: 'Small VP bundle for battlepass or extras',
  },
];

export default function App() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);

  const supabase = createClient();
  const serverUrl = `https://${projectId}.supabase.co/functions/v1/make-server-c3fbedb2`;

  // Check for existing session on mount
  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async () => {
    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (error) {
        console.log('Session check error:', error);
        return;
      }

      if (session) {
        setIsLoggedIn(true);
        setAccessToken(session.access_token);
        await fetchUserProfile(session.access_token);
      }
    } catch (error) {
      console.log('Error checking session:', error);
    }
  };

  const fetchUserProfile = async (token: string) => {
    try {
      const response = await fetch(`${serverUrl}/profile`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const profile = await response.json();
        setUserProfile(profile);
      }
    } catch (error) {
      console.log('Error fetching profile:', error);
    }
  };

  const handleAddToCart = (product: Product) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        toast.success(`${product.name} quantity increased!`);
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      toast.success(`${product.name} added to cart!`);
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const handleRemoveItem = (id: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
    toast.success('Item removed from cart');
  };

  const handleUpdateQuantity = (id: string, quantity: number) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, quantity } : item
      )
    );
  };

  const handleLogin = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        toast.error(`Login failed: ${error.message}`);
        throw error;
      }

      if (data.session) {
        setIsLoggedIn(true);
        setAccessToken(data.session.access_token);
        await fetchUserProfile(data.session.access_token);
        setIsAuthOpen(false);
        toast.success('Welcome back! You are now logged in.');
      }
    } catch (error) {
      console.log('Login error:', error);
      throw error;
    }
  };

  const handleSignUp = async (data: SignUpData) => {
    try {
      const response = await fetch(`${serverUrl}/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`,
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        toast.error(`Sign up failed: ${result.error}`);
        throw new Error(result.error);
      }

      // Now sign in the user
      const { data: authData, error: signInError } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      });

      if (signInError) {
        toast.error(`Auto sign-in failed: ${signInError.message}`);
        throw signInError;
      }

      if (authData.session) {
        setIsLoggedIn(true);
        setAccessToken(authData.session.access_token);
        setUserProfile({
          email: data.email,
          fullName: data.fullName,
          phone: data.phone,
          address: data.address,
        });
        setIsAuthOpen(false);
        toast.success('Account created successfully! Welcome to VALORANT Store.');
      }
    } catch (error) {
      console.log('Sign up error:', error);
      throw error;
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
        },
      });

      if (error) {
        // Check if it's the "provider not enabled" error
        if (error.message.includes('provider is not enabled') || error.message.includes('Unsupported provider')) {
          toast.error(
            'Google Sign-In is not configured yet. Please enable Google provider in your Supabase dashboard under Authentication > Providers',
            { duration: 8000 }
          );
        } else {
          toast.error(`Google sign-in failed: ${error.message}`);
        }
        throw error;
      }

      // Note: OAuth will redirect, so state updates will happen after redirect
      toast.info('Redirecting to Google for authentication...');
    } catch (error) {
      console.log('Google login error:', error);
      throw error;
    }
  };

  const handleUpdateProfile = async (data: Partial<UserProfile>) => {
    try {
      if (!accessToken) {
        toast.error('Not authenticated');
        return;
      }

      const response = await fetch(`${serverUrl}/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        toast.error(`Profile update failed: ${result.error}`);
        throw new Error(result.error);
      }

      setUserProfile((prev) => ({ ...prev!, ...data }));
      toast.success('Profile updated successfully!');
    } catch (error) {
      console.log('Profile update error:', error);
      throw error;
    }
  };

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      setIsLoggedIn(false);
      setUserProfile(null);
      setAccessToken(null);
      setCartItems([]);
      toast.success('Logged out successfully');
    } catch (error) {
      console.log('Logout error:', error);
      toast.error('Error logging out');
    }
  };

  const handleCheckout = async () => {
    if (!isLoggedIn || !accessToken) {
      setIsCartOpen(false);
      setIsAuthOpen(true);
      toast.info('Please sign in to complete your purchase');
      return;
    }

    try {
      const total = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

      const response = await fetch(`${serverUrl}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          items: cartItems,
          total,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        toast.error(`Checkout failed: ${result.error}`);
        throw new Error(result.error);
      }

      toast.success(
        `Order placed! Total: ${total.toFixed(2)}. Redemption codes sent to ${userProfile?.email}`,
        { duration: 5000 }
      );

      // Show redemption codes
      result.order.items.forEach((item: any) => {
        toast.info(
          `${item.name} - Code: ${item.redemptionCode}`,
          { duration: 10000 }
        );
      });

      // Clear cart after successful checkout
      setCartItems([]);
      setIsCartOpen(false);
    } catch (error) {
      console.log('Checkout error:', error);
      toast.error('Failed to complete checkout');
    }
  };

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-background">
      <Header 
        cartCount={cartCount} 
        onCartClick={() => setIsCartOpen(true)}
        isLoggedIn={isLoggedIn}
        userEmail={userProfile?.email}
        onLoginClick={() => setIsAuthOpen(true)}
        onProfileClick={() => setIsProfileOpen(true)}
        onLogout={handleLogout}
      />
      <Hero />
      
      <ProductSection
        id="skins"
        title="Gun Skins"
        description="Unlock legendary weapon skins and dominate the battlefield in style"
        products={gunSkins}
        onAddToCart={handleAddToCart}
      />
      
      <div className="bg-secondary/30">
        <ProductSection
          id="ids"
          title="Premium Accounts"
          description="High-ranked accounts with exclusive items and unlocked content"
          products={premiumIds}
          onAddToCart={handleAddToCart}
        />
      </div>
      
      <ProductSection
        id="vp"
        title="VP Points"
        description="Get Valorant Points to unlock any item you desire"
        products={vpPoints}
        onAddToCart={handleAddToCart}
      />
      
      <ShoppingCartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onRemoveItem={handleRemoveItem}
        onUpdateQuantity={handleUpdateQuantity}
        isLoggedIn={isLoggedIn}
        onCheckout={handleCheckout}
      />

      <AuthDialog
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onLogin={handleLogin}
        onSignUp={handleSignUp}
        onGoogleLogin={handleGoogleLogin}
      />

      <ProfileDialog
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        profile={userProfile}
        onUpdateProfile={handleUpdateProfile}
      />
      
      <Toaster />
    </div>
  );
}
