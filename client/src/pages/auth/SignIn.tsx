// src/pages/auth/SignIn.tsx
import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { 
  Eye, EyeOff, User, Lock, LogIn, Home, ArrowRight, Fingerprint, 
  Shield, Zap, Award, ChevronRight, AlertCircle 
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const SignIn: React.FC = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [showPassword, setShowPassword] = useState(false);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [isUsernameFocused, setIsUsernameFocused] = useState(false);
    const [isPasswordFocused, setIsPasswordFocused] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const [capsLockOn, setCapsLockOn] = useState(false);
    const [passwordStrength, setPasswordStrength] = useState(0);

    // Check caps lock
    const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.getModifierState('CapsLock')) {
            setCapsLockOn(true);
        } else {
            setCapsLockOn(false);
        }
    };

    // Password strength checker
    useEffect(() => {
        if (password) {
            let strength = 0;
            if (password.length >= 6) strength++;
            if (password.match(/[a-z]+/)) strength++;
            if (password.match(/[A-Z]+/)) strength++;
            if (password.match(/[0-9]+/)) strength++;
            if (password.match(/[$@#&!]+/)) strength++;
            setPasswordStrength(strength);
        } else {
            setPasswordStrength(0);
        }
    }, [password]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            const response = await axios.post(`${API_BASE_URL}/api/auth/login`, {
                username,
                password
            }, {
                headers: {
                    'Content-Type': 'application/json',
                },
                withCredentials: true
            });

            if (response.data.token && response.data.user) {
                if (rememberMe) {
                    localStorage.setItem('rememberMe', 'true');
                }
                login(response.data.token, response.data.user);
                navigate('/');
            }
        } catch (err: any) {
            if (err.code === 'ERR_NETWORK') {
                setError('Cannot connect to server. Please check if backend is running on port 5000');
            } else if (err.response) {
                setError(err.response.data.message || 'Login failed. Please try again.');
            } else if (err.request) {
                setError('No response from server. Please check your connection.');
            } else {
                setError('An error occurred. Please try again.');
            }
        } finally {
            setIsLoading(false);
        }
    };

    // Animation variants
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1,
                delayChildren: 0.3
            }
        }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: {
            y: 0,
            opacity: 1,
            transition: {
                type: "spring" as const,
                stiffness: 100,
                damping: 12
            }
        }
    };

    const floatingOrbs = [
        { top: "10%", left: "5%", size: "300px", color: "purple", delay: 0, duration: 20 },
        { top: "70%", left: "85%", size: "250px", color: "pink", delay: 5, duration: 25 },
        { top: "40%", left: "50%", size: "200px", color: "blue", delay: 10, duration: 30 },
        { top: "80%", left: "15%", size: "180px", color: "cyan", delay: 15, duration: 22 },
        { top: "15%", left: "80%", size: "220px", color: "orange", delay: 20, duration: 28 },
    ];

    return (
        <>
            <Helmet>
                <title>Sign In</title>
                <meta name="description" content="Secure and modern login experience" />
            </Helmet>

            <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-gray-900 via-indigo-900 to-purple-900">
                {/* Animated Gradient Background */}
                <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 via-transparent to-pink-500/10 animate-gradient-x" />
                
                {/* Grid Pattern */}
                <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cdefs%3E%3Cpattern%20id%3D%22grid%22%20width%3D%2260%22%20height%3D%2260%22%20patternUnits%3D%22userSpaceOnUse%22%3E%3Cpath%20d%3D%22M%2060%200%20L%200%200%200%2060%22%20fill%3D%22none%22%20stroke%3D%22rgba(255%2C255%2C255%2C0.03)%22%20stroke-width%3D%221%22%2F%3E%3C%2Fpattern%3E%3C%2Fdefs%3E%3Crect%20width%3D%22100%25%22%20height%3D%22100%25%22%20fill%3D%22url(%23grid)%22%2F%3E%3C%2Fsvg%3E')]" />

                {/* Floating Orbs */}
                {floatingOrbs.map((orb, index) => (
                    <motion.div
                        key={index}
                        className={`absolute rounded-full mix-blend-multiply filter blur-3xl opacity-20 ${
                            orb.color === 'purple' ? 'bg-purple-500' :
                            orb.color === 'pink' ? 'bg-pink-500' :
                            orb.color === 'blue' ? 'bg-blue-500' :
                            orb.color === 'cyan' ? 'bg-cyan-500' :
                            'bg-orange-500'
                        }`}
                        style={{
                            top: orb.top,
                            left: orb.left,
                            width: orb.size,
                            height: orb.size,
                        }}
                        animate={{
                            x: [0, 30, -20, 0],
                            y: [0, -40, 20, 0],
                            scale: [1, 1.2, 0.9, 1],
                        }}
                        transition={{
                            duration: orb.duration,
                            delay: orb.delay,
                            repeat: Infinity,
                            repeatType: "reverse",
                            ease: "easeInOut"
                        }}
                    />
                ))}

                {/* Home Button */}
                <motion.button
                    initial={{ x: -100, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 100 }}
                    onClick={() => navigate('/')}
                    className="absolute top-6 left-6 z-30 flex items-center gap-2 px-5 py-2.5 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl text-white hover:bg-white/20 transition-all duration-300 hover:scale-105 group"
                >
                    <Home className="w-4 h-4 group-hover:rotate-12 transition-transform" />
                    <span className="text-sm font-medium">Home</span>
                </motion.button>

                {/* Main Content */}
                <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
                    <motion.div
                        variants={containerVariants}
                        initial="hidden"
                        animate="visible"
                        className="w-full max-w-md"
                    >
                        {/* Brand Section */}
                        <motion.div variants={itemVariants} className="text-center mb-8">
                            <h1 className="text-5xl font-bold mb-3 bg-gradient-to-r from-white via-purple-200 to-pink-200 bg-clip-text text-transparent">
                                Welcome Back
                            </h1>
                            <p className="text-purple-200 text-base">
                                Sign in to access your personalized dashboard
                            </p>
                        </motion.div>

                        {/* Login Card */}
                        <motion.div
                            variants={itemVariants}
                            className="backdrop-blur-xl bg-white/5 rounded-3xl shadow-2xl border border-white/20 p-8 hover:shadow-purple-500/20 transition-all duration-500"
                        >
                            {/* Error Message */}
                            <AnimatePresence>
                                {error && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        className="mb-6 p-3 bg-red-500/20 backdrop-blur-sm border border-red-500/50 rounded-xl text-red-200 text-sm flex items-center gap-2"
                                    >
                                        <AlertCircle className="w-4 h-4 flex-shrink-0" />
                                        <span>{error}</span>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                {/* Username Field */}
                                <motion.div variants={itemVariants} className="group">
                                    <div className="relative">
                                        <User className={`absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 transition-colors z-10 ${isUsernameFocused || username ? 'text-purple-400' : 'text-purple-300/50'}`} />
                                        <input
                                            type="text"
                                            id="username"
                                            value={username}
                                            onChange={(e) => setUsername(e.target.value)}
                                            onFocus={() => setIsUsernameFocused(true)}
                                            onBlur={() => setIsUsernameFocused(false)}
                                            className="w-full pl-12 pr-4 pt-4 pb-3 bg-white/5 border-2 border-white/10 rounded-2xl text-white placeholder-transparent focus:outline-none focus:border-purple-500 focus:bg-white/10 transition-all duration-300"
                                            placeholder="username"
                                            required
                                        />
                                        <label
                                            htmlFor="username"
                                            className={`absolute left-12 transition-all duration-300 pointer-events-none
                                                ${(isUsernameFocused || username)
                                                    ? 'text-xs -top-2.5 text-purple-400 bg-gradient-to-r from-gray-900 to-purple-900 px-2 rounded-full'
                                                    : 'text-base left-12 top-1/2 -translate-y-1/2 text-purple-300/50'
                                                }`}
                                        >
                                            Username or Email
                                        </label>
                                    </div>
                                </motion.div>

                                {/* Password Field */}
                                <motion.div variants={itemVariants} className="group">
                                    <div className="relative">
                                        <Lock className={`absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 transition-colors z-10 ${isPasswordFocused || password ? 'text-purple-400' : 'text-purple-300/50'}`} />
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            id="password"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            onFocus={() => setIsPasswordFocused(true)}
                                            onBlur={() => setIsPasswordFocused(false)}
                                            onKeyUp={handleKeyPress}
                                            className="w-full pl-12 pr-12 pt-4 pb-3 bg-white/5 border-2 border-white/10 rounded-2xl text-white placeholder-transparent focus:outline-none focus:border-purple-500 focus:bg-white/10 transition-all duration-300"
                                            placeholder="password"
                                            required
                                        />
                                        <label
                                            htmlFor="password"
                                            className={`absolute left-12 transition-all duration-300 pointer-events-none
                                                ${(isPasswordFocused || password)
                                                    ? 'text-xs -top-2.5 text-purple-400 bg-gradient-to-r from-gray-900 to-purple-900 px-2 rounded-full'
                                                    : 'text-base left-12 top-1/2 -translate-y-1/2 text-purple-300/50'
                                                }`}
                                        >
                                            Password
                                        </label>
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-4 top-1/2 transform -translate-y-1/2 text-purple-300/50 hover:text-purple-300 transition-colors"
                                        >
                                            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                        </button>
                                    </div>
                                    
                                    {/* Caps Lock Warning */}
                                    <AnimatePresence>
                                        {capsLockOn && (
                                            <motion.div
                                                initial={{ opacity: 0, y: -5 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -5 }}
                                                className="mt-2 text-xs text-yellow-400 flex items-center gap-1"
                                            >
                                                <AlertCircle className="w-3 h-3" />
                                                Caps Lock is on
                                            </motion.div>
                                        )}
                                    </AnimatePresence>

                                    {/* Password Strength Indicator */}
                                    {password && (
                                        <motion.div
                                            initial={{ opacity: 0, width: 0 }}
                                            animate={{ opacity: 1, width: "100%" }}
                                            className="mt-2 h-1 bg-white/10 rounded-full overflow-hidden"
                                        >
                                            <motion.div
                                                initial={{ width: 0 }}
                                                animate={{ width: `${(passwordStrength / 5) * 100}%` }}
                                                className={`h-full rounded-full transition-all duration-500 ${
                                                    passwordStrength <= 2 ? 'bg-red-500' :
                                                    passwordStrength <= 3 ? 'bg-yellow-500' :
                                                    passwordStrength <= 4 ? 'bg-blue-500' :
                                                    'bg-green-500'
                                                }`}
                                            />
                                        </motion.div>
                                    )}
                                </motion.div>

                                {/* Remember Me & Forgot Password */}
                                <motion.div variants={itemVariants} className="flex items-center justify-between">
                                    <label className="flex items-center gap-2 cursor-pointer group">
                                        <div className="relative">
                                            <input
                                                type="checkbox"
                                                checked={rememberMe}
                                                onChange={(e) => setRememberMe(e.target.checked)}
                                                className="peer sr-only"
                                            />
                                            <div className="w-5 h-5 border-2 border-white/30 rounded-md bg-white/5 peer-checked:bg-purple-500 peer-checked:border-purple-500 transition-all duration-300"></div>
                                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                                <svg className={`w-3 h-3 text-white transition-all duration-300 ${rememberMe ? 'opacity-100 scale-100' : 'opacity-0 scale-0'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                                </svg>
                                            </div>
                                        </div>
                                        <span className="text-sm text-purple-200 group-hover:text-purple-100 transition-colors">
                                            Remember me
                                        </span>
                                    </label>
                                    <a href="/forgot-password" className="text-sm text-purple-300 hover:text-purple-100 transition-colors flex items-center gap-1 group">
                                        Forgot password?
                                        <ChevronRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                                    </a>
                                </motion.div>

                                {/* Submit Button */}
                                <motion.button
                                    variants={itemVariants}
                                    type="submit"
                                    disabled={isLoading}
                                    className="group relative w-full py-4 px-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-2xl shadow-lg hover:shadow-purple-500/50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-gray-900 transition-all duration-300 transform hover:scale-[1.02] disabled:opacity-70 disabled:cursor-not-allowed overflow-hidden"
                                >
                                    <span className="relative inline-flex items-center justify-center gap-2 w-full transition-all duration-300">
                                        {isLoading ? (
                                            <>
                                                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                                </svg>
                                                Signing in...
                                            </>
                                        ) : (
                                            <>
                                                <LogIn className="w-5 h-5 group-hover:scale-110 transition-transform" />
                                                Sign In
                                                <ArrowRight className="absolute right-8 top-1/2 transform -translate-y-1/2 opacity-0 group-hover:opacity-100 group-hover:translate-x-2 transition-all duration-300 w-5 h-5" />
                                            </>
                                        )}
                                    </span>
                                </motion.button>

                                {/* Divider */}
                                <motion.div variants={itemVariants} className="relative">
                                    <div className="absolute inset-0 flex items-center">
                                        <div className="w-full border-t border-white/20"></div>
                                    </div>
                                    <div className="relative flex justify-center text-sm">
                                        <span className="px-4 bg-transparent text-purple-300 text-xs">OR CONTINUE WITH</span>
                                    </div>
                                </motion.div>

                                {/* Social Login - Using valid icons from lucide-react */}
                                <motion.div variants={itemVariants} className="grid grid-cols-3 gap-3">
                                    <button
                                        type="button"
                                        className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white/5 border border-white/20 rounded-xl text-purple-200 hover:text-white hover:bg-gray-700 transition-all duration-300 hover:scale-105 group"
                                    >
                                        <svg className="w-4 h-4 group-hover:scale-110 transition-transform" fill="currentColor" viewBox="0 0 24 24">
                                            <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
                                        </svg>
                                        <span className="text-sm font-medium hidden sm:inline">GitHub</span>
                                    </button>
                                    <button
                                        type="button"
                                        className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white/5 border border-white/20 rounded-xl text-purple-200 hover:text-white hover:bg-red-600 transition-all duration-300 hover:scale-105 group"
                                    >
                                        <svg className="w-4 h-4 group-hover:scale-110 transition-transform" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z"/>
                                        </svg>
                                        <span className="text-sm font-medium hidden sm:inline">Google</span>
                                    </button>
                                    <button
                                        type="button"
                                        className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white/5 border border-white/20 rounded-xl text-purple-200 hover:text-white hover:bg-green-600 transition-all duration-300 hover:scale-105 group"
                                    >
                                        <Fingerprint className="w-4 h-4 group-hover:scale-110 transition-transform" />
                                        <span className="text-sm font-medium hidden sm:inline">Biometric</span>
                                    </button>
                                </motion.div>

                                {/* Security Badge */}
                                <motion.div variants={itemVariants} className="flex items-center justify-center gap-2 mt-4 pt-4 border-t border-white/10">
                                    <Shield className="w-4 h-4 text-green-400" />
                                    <span className="text-xs text-purple-300">256-bit SSL Secure</span>
                                    <Zap className="w-4 h-4 text-yellow-400 ml-2" />
                                    <span className="text-xs text-purple-300">2FA Available</span>
                                </motion.div>
                            </form>

                            {/* Sign Up Link */}
                            <motion.p variants={itemVariants} className="text-center text-purple-200 text-sm mt-6">
                                Don't have an account?{' '}
                                <a href="/signup" className="font-semibold text-purple-300 hover:text-purple-100 transition-colors inline-flex items-center gap-1 group">
                                    Sign up now
                                    <ChevronRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                                </a>
                            </motion.p>
                        </motion.div>

                        {/* Features */}
                        <motion.div
                            variants={itemVariants}
                            className="mt-6 flex justify-center gap-6 text-xs text-purple-300/70"
                        >
                            <div className="flex items-center gap-1">
                                <Award className="w-3 h-3" />
                                <span>Secure Login</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <Shield className="w-3 h-3" />
                                <span>Privacy Protected</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <Zap className="w-3 h-3" />
                                <span>Fast Access</span>
                            </div>
                        </motion.div>
                    </motion.div>
                </div>
            </div>

            <style>{`
                @keyframes gradient-x {
                    0%, 100% { transform: translateX(-100%); }
                    50% { transform: translateX(100%); }
                }
                
                .animate-gradient-x {
                    animation: gradient-x 15s ease infinite;
                }
                
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
                
                .animate-spin {
                    animation: spin 1s linear infinite;
                }
            `}</style>
        </>
    );
};

export default SignIn;