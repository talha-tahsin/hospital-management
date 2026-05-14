// src/pages/auth/SignUp.tsx
import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate, Link } from 'react-router-dom';
import {
  Eye, EyeOff, User, Mail, Lock, UserPlus, Home,
  Shield, CheckCircle, XCircle, AlertCircle,
  ArrowRight, Sparkles, Fingerprint, HeartHandshake
} from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

interface FormData {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}

interface PasswordStrength {
  score: number;
  message: string;
  color: string;
  requirements: {
    length: boolean;
    uppercase: boolean;
    lowercase: boolean;
    number: boolean;
    special: boolean;
  };
}

const SignUp: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState<FormData>({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  // Focus states for floating labels
  const [focused, setFocused] = useState<Record<string, boolean>>({});

  // Password strength
  const [passwordStrength, setPasswordStrength] = useState<PasswordStrength>({
    score: 0,
    message: 'Very Weak',
    color: 'red',
    requirements: {
      length: false,
      uppercase: false,
      lowercase: false,
      number: false,
      special: false,
    },
  });

  // Password match status
  const [passwordsMatch, setPasswordsMatch] = useState(true);

  // Username availability
  const [isCheckingUsername, setIsCheckingUsername] = useState(false);
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null);
  const [usernameTimeout, setUsernameTimeout] = useState<ReturnType<typeof setTimeout>>();

  // Email availability
  const [isCheckingEmail, setIsCheckingEmail] = useState(false);
  const [emailAvailable, setEmailAvailable] = useState<boolean | null>(null);
  const [emailTimeout, setEmailTimeout] = useState<ReturnType<typeof setTimeout>>();

  // Validation functions
  const validateUsername = (username: string): string => {
    if (!username) return 'Username is required';
    if (username.length < 3) return 'Username must be at least 3 characters';
    if (username.length > 50) return 'Username must be less than 50 characters';
    if (!/^[a-zA-Z0-9_]+$/.test(username)) return 'Username can only contain letters, numbers, and underscores';
    return '';
  };

  const validateEmail = (email: string): string => {
    if (!email) return 'Email is required';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) return 'Please enter a valid email address';
    if (email.length > 255) return 'Email must be less than 255 characters';
    return '';
  };

  const validatePassword = (password: string): string => {
    if (!password) return 'Password is required';
    if (password.length < 8) return 'Password must be at least 8 characters';
    return '';
  };

  const checkPasswordStrength = (password: string) => {
    const requirements = {
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
    };

    const metCount = Object.values(requirements).filter(Boolean).length;

    let score = 0;
    let message = '';
    let color = '';

    if (password.length === 0) {
      score = 0;
      message = 'Enter a password';
      color = 'gray';
    } else if (metCount <= 2) {
      score = 1;
      message = 'Weak';
      color = 'red';
    } else if (metCount === 3) {
      score = 2;
      message = 'Fair';
      color = 'orange';
    } else if (metCount === 4) {
      score = 3;
      message = 'Good';
      color = 'blue';
    } else {
      score = 4;
      message = 'Strong';
      color = 'green';
    }

    setPasswordStrength({
      score,
      message,
      color,
      requirements,
    });
  };

  const checkUsernameAvailability = async (username: string) => {
    if (!username || username.length < 3) return;

    setIsCheckingUsername(true);
    if (usernameTimeout) clearTimeout(usernameTimeout);

    const timeout = setTimeout(async () => {
      try {
        // Change to POST request with body
        const response = await axios.post(`${API_BASE_URL}/api/auth/check-username`,
          { username },
          {
            headers: {
              'Content-Type': 'application/json',
            },
          }
        );
        setUsernameAvailable(response.data.available);
      } catch (err) {
        console.error('Error checking username:', err);
        setUsernameAvailable(null);
      } finally {
        setIsCheckingUsername(false);
      }
    }, 500);

    setUsernameTimeout(timeout);
  };

  const checkEmailAvailability = async (email: string) => {
    // Only check if email is valid format
    if (!email || validateEmail(email)) return;

    setIsCheckingEmail(true);
    if (emailTimeout) clearTimeout(emailTimeout);

    const timeout = setTimeout(async () => {
      try {
        const response = await axios.post(`${API_BASE_URL}/api/auth/check-email`,
          { email },
          {
            headers: {
              'Content-Type': 'application/json',
            },
          }
        );
        // Make sure we're setting the state based on the response
        setEmailAvailable(response.data.available);
      } catch (err) {
        console.error('Error checking email:', err);
        setEmailAvailable(null);
      } finally {
        setIsCheckingEmail(false);
      }
    }, 500);

    setEmailTimeout(timeout);
  };

  // Handle input changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    // Clear field-specific error when user starts typing
    if (error) setError('');

    // Real-time validation
    if (name === 'username') {
      checkUsernameAvailability(value);
      setUsernameAvailable(null);
    } else if (name === 'email') {
      checkEmailAvailability(value);
      setEmailAvailable(null);
    } else if (name === 'password') {
      checkPasswordStrength(value);
      if (formData.confirmPassword) {
        setPasswordsMatch(value === formData.confirmPassword);
      }
    } else if (name === 'confirmPassword') {
      setPasswordsMatch(value === formData.password);
    }
  };

  const handleBlur = (field: string) => {
    setTouched(prev => ({ ...prev, [field]: true }));
  };

  const handleFocus = (field: string) => {
    setFocused(prev => ({ ...prev, [field]: true }));
  };

  const getFieldError = (field: keyof FormData): string => {
    if (!touched[field]) return '';

    switch (field) {
      case 'username':
        return validateUsername(formData.username);
      case 'email':
        return validateEmail(formData.email);
      case 'password':
        return validatePassword(formData.password);
      case 'confirmPassword':
        if (formData.confirmPassword && !passwordsMatch) return 'Passwords do not match';
        return '';
      default:
        return '';
    }
  };

  const isFormValid = (): boolean => {
    // Debug logging to see what's happening
    const usernameError = validateUsername(formData.username);
    const isUsernameValid = !usernameError;
    const isUsernameAvailable = usernameAvailable === true;
    const usernameValid = isUsernameValid && (formData.username === '' ? true : isUsernameAvailable);

    const emailError = validateEmail(formData.email);
    const isEmailValid = !emailError;
    // Only check email availability if email is valid AND not empty
    const isEmailAvailable = emailAvailable === true;
    // For email: must be valid AND (if email has content, must be available)
    const emailValid = isEmailValid && (formData.email === '' ? true : isEmailAvailable);

    const isPasswordValid = !validatePassword(formData.password) && formData.password.length > 0;
    const isConfirmPasswordValid = passwordsMatch && formData.confirmPassword.length > 0;

    // Log for debugging
    console.log({
      usernameValid,
      emailValid,
      isPasswordValid,
      isConfirmPasswordValid,
      usernameAvailable,
      emailAvailable,
      formData: {
        username: formData.username,
        email: formData.email,
        password: formData.password.length,
        confirmPassword: formData.confirmPassword.length
      }
    });

    return usernameValid && emailValid && isPasswordValid && isConfirmPasswordValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Mark all fields as touched
    setTouched({
      username: true,
      email: true,
      password: true,
      confirmPassword: true,
    });

    // Validate all fields
    const usernameError = validateUsername(formData.username);
    const emailError = validateEmail(formData.email);
    const passwordError = validatePassword(formData.password);

    if (usernameError || emailError || passwordError || !passwordsMatch) {
      setError('Please fix the errors before submitting');
      return;
    }

    if (usernameAvailable === false) {
      setError('Username is already taken');
      return;
    }

    if (emailAvailable === false) {
      setError('Email is already registered');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await axios.post(`${API_BASE_URL}/api/auth/register`, {
        username: formData.username,
        email: formData.email,
        password: formData.password,
        role: 'user',
        isActive: true,
      }, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      setSuccess('Account created successfully! Redirecting to login...');

      // Auto login after successful registration
      if (response.data.token && response.data.user) {
        login(response.data.token, response.data.user);
        setTimeout(() => {
          navigate('/');
        }, 1500);
      } else {
        setTimeout(() => {
          navigate('/signin');
        }, 2000);
      }
    } catch (err: any) {
      console.error('Registration error:', err);

      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else if (err.code === 'ERR_NETWORK') {
        setError('Cannot connect to server. Please check your connection.');
      } else {
        setError('Registration failed. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Cleanup timeouts
  useEffect(() => {
    return () => {
      if (usernameTimeout) clearTimeout(usernameTimeout);
      if (emailTimeout) clearTimeout(emailTimeout);
    };
  }, [usernameTimeout, emailTimeout]);

  return (
    <>
      <Helmet>
        <title>Create Account</title>
        <meta name="description" content="Join BGISP - Create your account to access geospatial tools and resources" />
      </Helmet>

      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-purple-900 relative overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:50px_50px]" />
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-indigo-500/10 to-transparent animate-pulse" />

        {/* Animated Orbs */}
        <div className="absolute top-20 left-10 w-96 h-96 bg-indigo-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-float" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-float-delayed" />
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-float-slow" />

        {/* Floating Particles */}
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="absolute animate-float-particle"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 5}s`,
                animationDuration: `${10 + Math.random() * 10}s`,
              }}
            >
              <Sparkles className="w-4 h-4 text-white/20" />
            </div>
          ))}
        </div>

        {/* Home Button */}
        <button
          onClick={() => navigate('/')}
          className="absolute top-6 left-6 z-20 flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl text-white hover:bg-white/20 transition-all duration-300 hover:scale-105 group"
        >
          <Home className="w-4 h-4 group-hover:rotate-12 transition-transform" />
          <span className="text-sm font-medium">Home</span>
        </button>

        <div className="relative min-h-screen flex items-center justify-center p-4">
          <div className="w-full max-w-5xl">
            <div className="grid md:grid-cols-2 gap-8">
              {/* Left Side - Brand Section */}
              <div className="hidden md:flex flex-col justify-center space-y-8 animate-fade-in-left">
                <div className="backdrop-blur-xl bg-white/5 rounded-2xl p-8 border border-white/20">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-12 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center">
                      <UserPlus className="w-6 h-6 text-white" />
                    </div>
                    <h2 className="text-3xl font-bold text-white">Join BGISP</h2>
                  </div>

                  <p className="text-purple-200 mb-8 leading-relaxed text-left text-justify">
                    Create your account to access powerful geospatial tools, collaborate with experts, and transform spatial data into actionable insights.
                  </p>

                  <div className="space-y-4">
                    <div className="flex items-center gap-3 text-purple-200">
                      <div className="w-8 h-8 bg-indigo-500/20 rounded-full flex items-center justify-center">
                        <CheckCircle className="w-4 h-4 text-indigo-400" />
                      </div>
                      <span>Access to Geoportal Map & Analysis Tools</span>
                    </div>
                    <div className="flex items-center gap-3 text-purple-200">
                      <div className="w-8 h-8 bg-indigo-500/20 rounded-full flex items-center justify-center">
                        <CheckCircle className="w-4 h-4 text-indigo-400" />
                      </div>
                      <span>Collaborate with Industry Experts</span>
                    </div>
                    <div className="flex items-center gap-3 text-purple-200">
                      <div className="w-8 h-8 bg-indigo-500/20 rounded-full flex items-center justify-center">
                        <CheckCircle className="w-4 h-4 text-indigo-400" />
                      </div>
                      <span>Save & Export Your Projects</span>
                    </div>
                    <div className="flex items-center gap-3 text-purple-200">
                      <div className="w-8 h-8 bg-indigo-500/20 rounded-full flex items-center justify-center">
                        <CheckCircle className="w-4 h-4 text-indigo-400" />
                      </div>
                      <span>24/7 Technical Support</span>
                    </div>
                  </div>

                  <div className="mt-8 pt-6 border-t border-white/10">
                    <div className="flex items-center gap-2 text-sm text-purple-300">
                      <HeartHandshake className="w-4 h-4" />
                      <span>Join 10,000+ happy users</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Side - Sign Up Form */}
              <div className="animate-fade-in-right">
                <div className="backdrop-blur-xl bg-white/10 rounded-2xl shadow-2xl border border-white/20 p-6 md:p-8 transform transition-all duration-500 hover:shadow-indigo-500/20">
                  <div className="text-center mb-6">
                    <h1 className="text-3xl font-bold text-white mb-2 bg-gradient-to-r from-white to-indigo-200 bg-clip-text text-transparent">
                      Create Account
                    </h1>
                    <p className="text-purple-200 text-sm">
                      Join us and start your journey today
                    </p>
                  </div>

                  {/* Success Message */}
                  {success && (
                    <div className="mb-4 p-4 bg-green-500/20 border border-green-500/50 rounded-xl text-green-200 text-sm animate-slide-up flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 flex-shrink-0" />
                      <span>{success}</span>
                    </div>
                  )}

                  {/* Error Message */}
                  {error && (
                    <div className="mb-4 p-4 bg-red-500/20 border border-red-500/50 rounded-xl text-red-200 text-sm animate-slide-up flex items-center gap-2">
                      <AlertCircle className="w-5 h-5 flex-shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Username Field */}
                    <div className="group animate-slide-up">
                      <div className="relative">
                        <User className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 transition-colors z-10 ${getFieldError('username') ? 'text-red-400' : 'text-purple-300 group-focus-within:text-indigo-400'
                          }`} />
                        <input
                          type="text"
                          name="username"
                          value={formData.username}
                          onChange={handleChange}
                          onFocus={() => handleFocus('username')}
                          onBlur={() => {
                            handleBlur('username');
                            setFocused(prev => ({ ...prev, username: false }));
                          }}
                          className={`w-full pl-10 pr-12 pt-3 pb-2 bg-transparent border rounded-xl text-white focus:outline-none focus:ring-2 transition-all duration-300 ${getFieldError('username')
                              ? 'border-red-500 focus:ring-red-500'
                              : usernameAvailable === true && formData.username
                                ? 'border-green-500 focus:ring-green-500'
                                : 'border-purple-300/30 focus:ring-indigo-500 focus:border-transparent'
                            }`}
                          placeholder=" "
                          required
                        />
                        <label
                          htmlFor="username"
                          className={`absolute transition-all duration-300 pointer-events-none px-1
                            ${(focused.username || formData.username)
                              ? 'text-xs -top-2.5 left-2 text-indigo-400 bg-gradient-to-r from-slate-900 to-indigo-900'
                              : 'text-sm left-10 top-1/2 -translate-y-1/2 text-purple-300/70'
                            }`}
                        >
                          Username
                        </label>
                        {isCheckingUsername && (
                          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                            <div className="w-5 h-5 border-2 border-purple-400 border-t-transparent rounded-full animate-spin" />
                          </div>
                        )}
                        {!isCheckingUsername && usernameAvailable === true && formData.username && (
                          <CheckCircle className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-green-500" />
                        )}
                        {!isCheckingUsername && usernameAvailable === false && formData.username && (
                          <XCircle className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-red-500" />
                        )}
                      </div>
                      {touched.username && getFieldError('username') && (
                        <p className="mt-1 text-xs text-red-400 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {getFieldError('username')}
                        </p>
                      )}
                      {usernameAvailable === true && formData.username && (
                        <p className="mt-1 text-xs text-green-400 flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" />
                          Username is available
                        </p>
                      )}
                    </div>

                    {/* Email Field */}
                    <div className="group animate-slide-up" style={{ animationDelay: '0.1s' }}>
                      <div className="relative">
                        <Mail className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 transition-colors z-10 ${getFieldError('email') ? 'text-red-400' : 'text-purple-300 group-focus-within:text-indigo-400'
                          }`} />
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          onFocus={() => handleFocus('email')}
                          onBlur={() => {
                            handleBlur('email');
                            setFocused(prev => ({ ...prev, email: false }));
                          }}
                          className={`w-full pl-10 pr-12 pt-3 pb-2 bg-transparent border rounded-xl text-white focus:outline-none focus:ring-2 transition-all duration-300 ${getFieldError('email')
                              ? 'border-red-500 focus:ring-red-500'
                              : emailAvailable === true && formData.email && !getFieldError('email')
                                ? 'border-green-500 focus:ring-green-500'
                                : 'border-purple-300/30 focus:ring-indigo-500 focus:border-transparent'
                            }`}
                          placeholder=" "
                          required
                        />
                        <label
                          htmlFor="email"
                          className={`absolute transition-all duration-300 pointer-events-none px-1
                            ${(focused.email || formData.email)
                              ? 'text-xs -top-2.5 left-2 text-indigo-400 bg-gradient-to-r from-slate-900 to-indigo-900'
                              : 'text-sm left-10 top-1/2 -translate-y-1/2 text-purple-300/70'
                            }`}
                        >
                          Email Address
                        </label>
                        {isCheckingEmail && (
                          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                            <div className="w-5 h-5 border-2 border-purple-400 border-t-transparent rounded-full animate-spin" />
                          </div>
                        )}
                        {!isCheckingEmail && emailAvailable === true && formData.email && !getFieldError('email') && (
                          <CheckCircle className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-green-500" />
                        )}
                        {!isCheckingEmail && emailAvailable === false && formData.email && !getFieldError('email') && (
                          <XCircle className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-red-500" />
                        )}
                      </div>
                      {touched.email && getFieldError('email') && (
                        <p className="mt-1 text-xs text-red-400 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {getFieldError('email')}
                        </p>
                      )}
                      {/* Always show availability message when email is valid and checked */}
                      {!isCheckingEmail && emailAvailable === true && formData.email && !getFieldError('email') && (
                        <p className="mt-1 text-xs text-green-400 flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" />
                          Email is available
                        </p>
                      )}
                      {!isCheckingEmail && emailAvailable === false && formData.email && !getFieldError('email') && (
                        <p className="mt-1 text-xs text-red-400 flex items-center gap-1">
                          <XCircle className="w-3 h-3" />
                          Email is already registered
                        </p>
                      )}
                    </div>

                    {/* Password Field */}
                    <div className="group animate-slide-up" style={{ animationDelay: '0.2s' }}>
                      <div className="relative">
                        <Lock className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 transition-colors z-10 ${getFieldError('password') ? 'text-red-400' : 'text-purple-300 group-focus-within:text-indigo-400'
                          }`} />
                        <input
                          type={showPassword ? "text" : "password"}
                          name="password"
                          value={formData.password}
                          onChange={handleChange}
                          onFocus={() => handleFocus('password')}
                          onBlur={() => {
                            handleBlur('password');
                            setFocused(prev => ({ ...prev, password: false }));
                          }}
                          className="w-full pl-10 pr-12 pt-3 pb-2 bg-transparent border border-purple-300/30 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-300"
                          placeholder=" "
                          required
                        />
                        <label
                          htmlFor="password"
                          className={`absolute transition-all duration-300 pointer-events-none px-1
                            ${(focused.password || formData.password)
                              ? 'text-xs -top-2.5 left-2 text-indigo-400 bg-gradient-to-r from-slate-900 to-indigo-900'
                              : 'text-sm left-10 top-1/2 -translate-y-1/2 text-purple-300/70'
                            }`}
                        >
                          Password
                        </label>
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-purple-300 hover:text-indigo-400 transition-colors"
                        >
                          {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>

                      {/* Password Strength Indicator */}
                      {formData.password && (
                        <div className="mt-2 space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex-1 h-1.5 bg-gray-700 rounded-full overflow-hidden">
                              <div
                                className={`h-full transition-all duration-300 rounded-full`}
                                style={{
                                  width: `${(passwordStrength.score / 4) * 100}%`,
                                  backgroundColor:
                                    passwordStrength.color === 'red' ? '#ef4444' :
                                      passwordStrength.color === 'orange' ? '#f59e0b' :
                                        passwordStrength.color === 'blue' ? '#3b82f6' :
                                          passwordStrength.color === 'green' ? '#10b981' : '#6b7280'
                                }}
                              />
                            </div>
                            <span className={`text-xs ml-2 font-medium`} style={{
                              color:
                                passwordStrength.color === 'red' ? '#ef4444' :
                                  passwordStrength.color === 'orange' ? '#f59e0b' :
                                    passwordStrength.color === 'blue' ? '#3b82f6' :
                                      passwordStrength.color === 'green' ? '#10b981' : '#9ca3af'
                            }}>
                              {passwordStrength.message}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div className={`flex items-center gap-1 ${passwordStrength.requirements.length ? 'text-green-400' : 'text-gray-500'}`}>
                              {passwordStrength.requirements.length ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                              <span>8+ characters</span>
                            </div>
                            <div className={`flex items-center gap-1 ${passwordStrength.requirements.uppercase ? 'text-green-400' : 'text-gray-500'}`}>
                              {passwordStrength.requirements.uppercase ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                              <span>Uppercase</span>
                            </div>
                            <div className={`flex items-center gap-1 ${passwordStrength.requirements.lowercase ? 'text-green-400' : 'text-gray-500'}`}>
                              {passwordStrength.requirements.lowercase ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                              <span>Lowercase</span>
                            </div>
                            <div className={`flex items-center gap-1 ${passwordStrength.requirements.number ? 'text-green-400' : 'text-gray-500'}`}>
                              {passwordStrength.requirements.number ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                              <span>Number</span>
                            </div>
                            <div className={`flex items-center gap-1 col-span-2 ${passwordStrength.requirements.special ? 'text-green-400' : 'text-gray-500'}`}>
                              {passwordStrength.requirements.special ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                              <span>Special character (!@#$%^&*)</span>
                            </div>
                          </div>
                        </div>
                      )}
                      {touched.password && getFieldError('password') && (
                        <p className="mt-1 text-xs text-red-400 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {getFieldError('password')}
                        </p>
                      )}
                    </div>

                    {/* Confirm Password Field */}
                    <div className="group animate-slide-up" style={{ animationDelay: '0.3s' }}>
                      <div className="relative">
                        <Lock className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 transition-colors z-10 ${!passwordsMatch && formData.confirmPassword ? 'text-red-400' : 'text-purple-300 group-focus-within:text-indigo-400'
                          }`} />
                        <input
                          type={showConfirmPassword ? "text" : "password"}
                          name="confirmPassword"
                          value={formData.confirmPassword}
                          onChange={handleChange}
                          onFocus={() => handleFocus('confirmPassword')}
                          onBlur={() => {
                            handleBlur('confirmPassword');
                            setFocused(prev => ({ ...prev, confirmPassword: false }));
                          }}
                          className={`w-full pl-10 pr-12 pt-3 pb-2 bg-transparent border rounded-xl text-white focus:outline-none focus:ring-2 transition-all duration-300 ${!passwordsMatch && formData.confirmPassword
                              ? 'border-red-500 focus:ring-red-500'
                              : passwordsMatch && formData.confirmPassword
                                ? 'border-green-500 focus:ring-green-500'
                                : 'border-purple-300/30 focus:ring-indigo-500 focus:border-transparent'
                            }`}
                          placeholder=" "
                          required
                        />
                        <label
                          htmlFor="confirmPassword"
                          className={`absolute transition-all duration-300 pointer-events-none px-1
                            ${(focused.confirmPassword || formData.confirmPassword)
                              ? 'text-xs -top-2.5 left-2 text-indigo-400 bg-gradient-to-r from-slate-900 to-indigo-900'
                              : 'text-sm left-10 top-1/2 -translate-y-1/2 text-purple-300/70'
                            }`}
                        >
                          Confirm Password
                        </label>
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-purple-300 hover:text-indigo-400 transition-colors"
                        >
                          {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                        {formData.confirmPassword && passwordsMatch && (
                          <CheckCircle className="absolute right-12 top-1/2 transform -translate-y-1/2 w-5 h-5 text-green-500" />
                        )}
                      </div>
                      {touched.confirmPassword && !passwordsMatch && formData.confirmPassword && (
                        <p className="mt-1 text-xs text-red-400 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          Passwords do not match
                        </p>
                      )}
                    </div>

                    {/* Terms and Conditions */}
                    <div className="flex items-center gap-2 animate-slide-up" style={{ animationDelay: '0.4s' }}>
                      <input
                        type="checkbox"
                        id="terms"
                        className="w-4 h-4 rounded border-purple-300/30 bg-transparent text-indigo-600 focus:ring-indigo-500 focus:ring-offset-0"
                        required
                      />
                      <label htmlFor="terms" className="text-sm text-purple-200">
                        I agree to the{' '}
                        <a href="/terms" className="text-indigo-400 hover:text-indigo-300 transition-colors">
                          Terms of Service
                        </a>{' '}
                        and{' '}
                        <a href="/privacy" className="text-indigo-400 hover:text-indigo-300 transition-colors">
                          Privacy Policy
                        </a>
                      </label>
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={isLoading || !isFormValid()}
                      className="group relative w-full py-4 px-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-indigo-500/50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-slate-900 transition-all duration-300 transform hover:scale-[1.02] disabled:opacity-70 disabled:cursor-not-allowed animate-slide-up overflow-hidden"
                      style={{ animationDelay: '0.5s' }}
                    >
                      <span className="relative inline-flex items-center justify-center w-full transition-all duration-300 gap-2">
                        {isLoading ? (
                          <>
                            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                            </svg>
                            <span>Creating account...</span>
                          </>
                        ) : (
                          <>
                            <UserPlus className="w-5 h-5" />
                            <span>Create Account</span>
                            <ArrowRight className="w-5 h-5 opacity-0 group-hover:opacity-100 transition-all duration-300 group-hover:translate-x-1" />
                          </>
                        )}
                      </span>
                    </button>

                    {/* Sign In Link */}
                    <p className="text-center text-purple-200 text-sm animate-slide-up" style={{ animationDelay: '0.6s' }}>
                      Already have an account?{' '}
                      <Link to="/signin" className="font-semibold text-indigo-400 hover:text-indigo-300 transition-colors inline-flex items-center gap-1 group">
                        Sign in
                        <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                      </Link>
                    </p>

                    {/* Alternative Sign Up */}
                    <div className="relative animate-slide-up" style={{ animationDelay: '0.7s' }}>
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-purple-300/30"></div>
                      </div>
                      <div className="relative flex justify-center text-sm">
                        <span className="px-4 bg-transparent text-purple-300"></span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 animate-slide-up hidden" style={{ animationDelay: '0.8s' }}>
                      <button
                        type="button"
                        className="flex items-center justify-center gap-2 px-4 py-2 bg-white/5 border border-purple-300/30 rounded-xl text-purple-200 hover:bg-white/10 transition-all duration-300 hover:scale-105 group"
                      >
                        <Fingerprint className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                        <span className="text-sm">Google</span>
                      </button>
                      <button
                        type="button"
                        className="flex items-center justify-center gap-2 px-4 py-2 bg-white/5 border border-purple-300/30 rounded-xl text-purple-200 hover:bg-white/10 transition-all duration-300 hover:scale-105 group"
                      >
                        <Shield className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                        <span className="text-sm">GitHub</span>
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(180deg); }
        }
        
        @keyframes float-delayed {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-30px) rotate(-180deg); }
        }
        
        @keyframes float-slow {
          0%, 100% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-15px) scale(1.1); }
        }
        
        @keyframes float-particle {
          0%, 100% { transform: translateY(0px) translateX(0px); opacity: 0; }
          50% { transform: translateY(-100px) translateX(50px); opacity: 1; }
        }
        
        @keyframes fade-in-left {
          from { opacity: 0; transform: translateX(-50px); }
          to { opacity: 1; transform: translateX(0); }
        }
        
        @keyframes fade-in-right {
          from { opacity: 0; transform: translateX(50px); }
          to { opacity: 1; transform: translateX(0); }
        }
        
        @keyframes slide-up {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        .animate-float {
          animation: float 8s ease-in-out infinite;
        }
        
        .animate-float-delayed {
          animation: float-delayed 10s ease-in-out infinite;
        }
        
        .animate-float-slow {
          animation: float-slow 12s ease-in-out infinite;
        }
        
        .animate-float-particle {
          animation: float-particle 8s ease-in-out infinite;
        }
        
        .animate-fade-in-left {
          animation: fade-in-left 0.8s ease-out;
        }
        
        .animate-fade-in-right {
          animation: fade-in-right 0.8s ease-out;
        }
        
        .animate-slide-up {
          animation: slide-up 0.6s ease-out forwards;
          opacity: 0;
        }
        
        .animate-spin {
          animation: spin 1s linear infinite;
        }
        
        .bg-grid-white {
          background-image: linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px),
                            linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px);
        }
      `}</style>
    </>
  );
};

export default SignUp;