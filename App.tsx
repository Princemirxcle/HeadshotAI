
import React, { useState, useEffect } from 'react';
import { Toaster, toast } from 'react-hot-toast';
import { EditorView } from './components/EditorView';
import { PricingView } from './components/PricingView';
import { LandingPage } from './components/LandingPage';
import { Button } from './components/Button';
import { supabase, isSupabaseConfigured } from './lib/supabaseClient';

type ViewState = 'landing' | 'editor' | 'pricing';

const App = () => {
  const [currentView, setCurrentView] = useState<ViewState>('landing');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Initialize Auth Session
  useEffect(() => {
    // 0. Check for Payment Redirects (Success or Failure)
    const params = new URLSearchParams(window.location.search);
    const status = params.get('status');

    if (status === 'succeeded' && params.get('payment_id')) {
        toast.success("Payment successful! Your plan has been upgraded.", {
            duration: 6000,
            icon: '🎉',
            style: {
                background: '#10B981', // Green background
                color: '#fff',
            }
        });
        // Clear query params to clean URL
        window.history.replaceState({}, document.title, window.location.pathname);
    } else if (status === 'failed') {
        toast.error("Payment failed or was cancelled. Please try again.", {
            duration: 5000,
            style: {
                background: '#991b1b', // Red background
                color: '#fff',
            }
        });
        window.history.replaceState({}, document.title, window.location.pathname);
    }

    if (!isSupabaseConfigured()) return;

    // 1. Check for existing session on load
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setIsAuthenticated(true);
        setUserId(session.user.id);
        if (currentView === 'landing') setCurrentView('editor');
      }
    });

    // 2. Listen for auth changes (login/logout/signup)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthenticated(!!session);
      if (session) {
        setUserId(session.user.id);
        setShowAuthModal(false);
        if (currentView === 'landing') setCurrentView('editor');
      } else {
        setUserId(null);
        setCurrentView('landing');
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Callback for Demo Mode (when Supabase is not configured)
  const handleLogin = () => {
    setIsAuthenticated(true);
    setUserId('demo-user-123'); // Fake ID for demo
    setShowAuthModal(false);
    setCurrentView('editor');
  };

  const handleLogout = async () => {
    if (isSupabaseConfigured()) {
        await supabase.auth.signOut();
    }
    setIsAuthenticated(false);
    setUserId(null);
    setCurrentView('landing');
  };

  const navigateTo = (view: ViewState) => {
    // Redirect to landing if trying to access editor while not authenticated
    if (view === 'editor' && !isAuthenticated) {
        setCurrentView('landing');
        setShowAuthModal(true);
        return;
    }
    setCurrentView(view);
  };

  const handleAuthTrigger = () => {
    if (currentView !== 'landing') {
        setCurrentView('landing');
    }
    setShowAuthModal(true);
  };

  return (
    <div className="min-h-screen bg-brand-900 text-zinc-100 selection:bg-brand-500/30 flex flex-col font-sans">
      <Toaster 
        position="top-center"
        toastOptions={{
            style: {
                background: '#1e1b4b',
                color: '#fff',
                border: '1px solid #312e81',
                fontSize: '14px'
            }
        }}
      />

      {/* Header */}
      <header className="w-full z-50 border-b border-white/5 bg-brand-900/80 backdrop-blur-md sticky top-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <button 
            onClick={() => navigateTo(isAuthenticated ? 'editor' : 'landing')} 
            className="flex items-center gap-2 hover:opacity-80 transition-opacity focus:outline-none group"
          >
             <span className="text-lg font-bold tracking-tight text-white group-hover:text-glow transition-all">ProHeadshot<span className="text-white font-normal">AI</span></span>
          </button>
          
          <div className="flex items-center gap-6 text-sm font-medium text-zinc-400">
            <button 
                onClick={() => navigateTo('pricing')} 
                className={`transition-colors ${currentView === 'pricing' ? 'text-white' : 'text-zinc-400 hover:text-white'}`}
            >
                Pricing
            </button>
            
            {isAuthenticated ? (
                 <div className="flex items-center gap-4">
                     <button 
                        onClick={() => navigateTo('editor')}
                        className={`${currentView === 'editor' ? 'text-white' : 'text-zinc-400 hover:text-white'} transition-colors`}
                     >
                        Editor
                     </button>
                     
                     <div className="flex items-center gap-3 pl-3 border-l border-zinc-700">
                         <Button variant="outline" onClick={handleLogout} className="h-8 px-3 text-xs">
                            Sign Out
                         </Button>
                     </div>
                 </div>
            ) : (
                <div className="flex items-center gap-4">
                    <button 
                        onClick={handleAuthTrigger} 
                        className="text-zinc-400 hover:text-white transition-colors"
                    >
                        Sign in
                    </button>
                    <Button 
                        variant="primary" 
                        onClick={handleAuthTrigger} 
                        className="h-9 px-4 text-xs bg-white text-black hover:bg-zinc-200"
                    >
                        Get Started
                    </Button>
                </div>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 w-full flex flex-col">
        {currentView === 'landing' && (
            <LandingPage 
                onLogin={handleLogin} 
                isAuthModalOpen={showAuthModal}
                setAuthModalOpen={setShowAuthModal}
            />
        )}
        
        {currentView === 'editor' && (
             <div className="w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 flex-1 flex flex-col">
                <EditorView />
             </div>
        )}

        {currentView === 'pricing' && (
            <div className="w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 flex-1 flex flex-col">
                <PricingView 
                  userId={userId} 
                  onBack={() => navigateTo(isAuthenticated ? 'editor' : 'landing')} 
                />
            </div>
        )}
      </main>
      
      {/* Footer */}
      <footer className="border-t border-white/5 py-14 bg-brand-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-10">
            {/* Brand */}
            <div className="flex flex-col gap-3">
              <span className="text-lg font-bold tracking-tight text-white">ProHeadshot<span className="font-normal">AI</span></span>
              <p className="text-zinc-500 text-sm leading-relaxed max-w-xs">
                Turn any selfie into a studio-quality professional headshot in seconds using AI.
              </p>
              <a href="https://www.producthunt.com/products/proheadshot-ai?embed=true&utm_source=badge-featured&utm_medium=badge&utm_campaign=badge-proheadshot-ai" target="_blank" rel="noopener noreferrer" className="mt-2 w-fit">
                <img src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1079365&theme=dark&t=1771077041545" alt="ProHeadshot AI on Product Hunt" width="200" height="43" />
              </a>
            </div>

            {/* Product */}
            <div className="flex flex-col gap-3">
              <span className="text-xs font-medium text-zinc-400 uppercase tracking-widest mb-1">Product</span>
              {[
                { label: 'Get Started', action: () => navigateTo(isAuthenticated ? 'editor' : 'landing') },
                { label: 'Pricing', action: () => navigateTo('pricing') },
              ].map((link) => (
                <button key={link.label} onClick={link.action} className="text-sm text-zinc-500 hover:text-white transition-colors text-left w-fit">
                  {link.label}
                </button>
              ))}
            </div>

            {/* Legal */}
            <div className="flex flex-col gap-3">
              <span className="text-xs font-medium text-zinc-400 uppercase tracking-widest mb-1">Legal</span>
              {['Privacy Policy', 'Terms of Service'].map((item) => (
                <span key={item} className="text-sm text-zinc-500">{item}</span>
              ))}
            </div>
          </div>

          <div className="border-t border-white/5 pt-6">
            <p className="text-zinc-600 text-xs text-center">&copy; {new Date().getFullYear()} ProHeadshot AI. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
