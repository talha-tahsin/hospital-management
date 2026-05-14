// src/pages/Home.tsx
import React, { useState, useEffect, useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import Header from '../components/Header';
import Footer from '../components/Footer';

// Import local slider images
import img1 from '../assets/slider/img1.png';
import img2 from '../assets/slider/img2.png';
import img3 from '../assets/slider/img3.png';
import img4 from '../assets/slider/img4.png';

const slides = [
  {
    id: 1,
    title: 'Welcome to Our BGISP',
    subtitle: 'Experience innovation and excellence',
    image: img1,
  },
  {
    id: 2,
    title: 'Join Our Committees',
    subtitle: 'Tech, Executive & More — Shape the future',
    image: img2,
  },
  {
    id: 3,
    title: 'Powerful Tools',
    subtitle: 'Discover Tool 1, 2, 3 to boost productivity',
    image: img3,
  },
  {
    id: 4,
    title: 'Innovation Hub',
    subtitle: 'Where ideas come to life',
    image: img4,
  },
];

// Fade-in-up animation component with intersection observer
const AnimatedSection: React.FC<{ children: React.ReactNode; delay?: number; className?: string }> = ({ 
  children, 
  delay = 0, 
  className = "" 
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: '50px' }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out ${className}`}
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translateY(0)' : 'translateY(40px)',
        transitionDelay: `${delay}ms`,
      }}
    >
      {children}
    </div>
  );
};

// Staggered card animation wrapper
const StaggeredContainer: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = "" }) => {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: '50px' }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={className}>
      {React.Children.map(children, (child, index) => (
        <div
          style={{
            opacity: isVisible ? 1 : 0,
            transform: isVisible ? 'translateY(0)' : 'translateY(30px)',
            transition: `all 0.6s cubic-bezier(0.2, 0.9, 0.4, 1.1) ${index * 0.1}s`,
          }}
        >
          {child}
        </div>
      ))}
    </div>
  );
};

// Counter animation component
const AnimatedCounter: React.FC<{ target: number; label: string; suffix?: string }> = ({ target, label, suffix = '+' }) => {
  const [count, setCount] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isVisible) return;

    let start = 0;
    const duration = 2000;
    const increment = target / (duration / 16);
    
    const timer = setInterval(() => {
      start += increment;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);

    return () => clearInterval(timer);
  }, [isVisible, target]);

  return (
    <div ref={ref} className="text-center">
      <div className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
        {count}{suffix}
      </div>
      <div className="text-gray-600 mt-2 font-medium">{label}</div>
    </div>
  );
};

// Typewriter effect component
const TypewriterText: React.FC<{ texts: string[] }> = ({ texts }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [displayText, setDisplayText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.5 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isVisible) return;

    const currentText = texts[currentIndex];
    let timer: ReturnType<typeof setTimeout>;

    if (isDeleting) {
      timer = setTimeout(() => {
        setDisplayText(prev => prev.slice(0, -1));
        if (displayText === '') {
          setIsDeleting(false);
          setCurrentIndex((prev) => (prev + 1) % texts.length);
        }
      }, 50);
    } else {
      timer = setTimeout(() => {
        setDisplayText(currentText.slice(0, displayText.length + 1));
        if (displayText === currentText) {
          setTimeout(() => setIsDeleting(true), 1500);
        }
      }, 100);
    }

    return () => clearTimeout(timer);
  }, [displayText, isDeleting, currentIndex, texts, isVisible]);

  return (
    <div ref={ref} className="text-2xl md:text-3xl font-semibold text-gray-800">
      {displayText}
      <span className="animate-pulse">|</span>
    </div>
  );
};

const Home: React.FC = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPageVisible, setIsPageVisible] = useState(false);

  useEffect(() => {
    // Page entrance animation
    setTimeout(() => setIsPageVisible(true), 100);
    
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  return (
    <>
      <Helmet>
        <title>Home</title>
        <meta name="description" content="Welcome to BGISP - Experience innovation, join committees, and access powerful tools" />
      </Helmet>

      <Header />
      
      {/* Main content with entrance animation */}
      <div 
        className="bg-gray-50"
        style={{
          opacity: isPageVisible ? 1 : 0,
          transition: 'opacity 0.8s cubic-bezier(0.2, 0.9, 0.4, 1.1)',
        }}
      >
        {/* Hero Slider Section */}
        <div className="relative h-[40vh] md:h-[45vh] lg:h-[50vh] overflow-hidden">
          {slides.map((slide, index) => (
            <div
              key={slide.id}
              className={`absolute inset-0 transition-all duration-1000 ease-out transform ${
                index === currentSlide 
                  ? 'translate-x-0 opacity-100 scale-100' 
                  : index < currentSlide 
                    ? '-translate-x-full opacity-0 scale-95' 
                    : 'translate-x-full opacity-0 scale-95'
              }`}
              style={{
                backgroundImage: `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.5)), url(${slide.image})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
            >
              <div className="flex flex-col items-center justify-center h-full text-center px-4">
                <h1 
                  className="text-3xl md:text-5xl font-bold mb-2 bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent"
                  style={{
                    animation: index === currentSlide ? 'fadeInUp 0.8s ease-out' : 'none',
                  }}
                >
                  {slide.title}
                </h1>
                <p 
                  className="text-base md:text-lg mb-4 max-w-2xl text-white"
                  style={{
                    animation: index === currentSlide ? 'fadeInUp 0.8s ease-out 0.2s both' : 'none',
                  }}
                >
                  {slide.subtitle}
                </p>
              </div>
            </div>
          ))}

          {/* Navigation Arrows with hover animation */}
          <button
            onClick={prevSlide}
            className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black/30 hover:bg-black/50 text-white p-1.5 rounded-full transition-all duration-300 hover:scale-110 z-10"
            aria-label="Previous slide"
          >
            <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
            onClick={nextSlide}
            className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black/30 hover:bg-black/50 text-white p-1.5 rounded-full transition-all duration-300 hover:scale-110 z-10"
            aria-label="Next slide"
          >
            <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>

          {/* Dots/Indicators with animation */}
          <div className="absolute bottom-3 left-0 right-0 flex justify-center space-x-2 z-10">
            {slides.map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                className={`rounded-full transition-all duration-300 ${
                  index === currentSlide 
                    ? 'bg-white w-6 md:w-8 h-1.5 md:h-2' 
                    : 'bg-white/50 w-1.5 h-1.5 md:w-2 md:h-2 hover:bg-white/80'
                }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Typewriter Section - New Feature */}
        <div className="bg-gradient-to-r from-gray-100 to-gray-200 py-12">
          <div className="max-w-4xl mx-auto text-center px-4">
            <p className="text-gray-600 mb-2 text-sm uppercase tracking-wider">What We Offer</p>
            <TypewriterText texts={[
              "Innovative Solutions for Modern Business",
              "Cutting-edge Technology Stack",
              "Expert Community & Support",
              "Endless Growth Opportunities"
            ]} />
          </div>
        </div>

        {/* Stats Counter Section - New Feature */}
        <div className="max-w-7xl mx-auto px-4 py-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <AnimatedCounter target={500} label="Happy Clients" suffix="+" />
            <AnimatedCounter target={120} label="Projects Completed" suffix="+" />
            <AnimatedCounter target={24} label="Expert Teams" suffix="" />
            <AnimatedCounter target={15} label="Years Experience" suffix="" />
          </div>
        </div>

        {/* Dynamic Content Section with Staggered Animation */}
        <div className="max-w-7xl mx-auto px-4 pb-16">
          <AnimatedSection delay={100} className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
              Explore Our Ecosystem
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Discover the resources, communities, and tools designed to help you succeed
            </p>
          </AnimatedSection>

          <StaggeredContainer className="grid md:grid-cols-3 gap-6 md:gap-8">
            {[
              {
                title: 'Organizations',
                description: 'Connect with leading organizations and grow your network. Access exclusive events and partnerships.',
                icon: '🏢',
                color: 'from-blue-500 to-blue-600',
                bgColor: 'bg-blue-50',
                hoverColor: 'hover:border-blue-200',
              },
              {
                title: 'Committees',
                description: 'Join Tech, Executive, and other committees to lead change and make an impact in the industry.',
                icon: '👥',
                color: 'from-green-500 to-green-600',
                bgColor: 'bg-green-50',
                hoverColor: 'hover:border-green-200',
              },
              {
                title: 'Tools',
                description: 'Access powerful tools to streamline your work, boost productivity, and achieve better results.',
                icon: '🛠️',
                color: 'from-purple-500 to-purple-600',
                bgColor: 'bg-purple-50',
                hoverColor: 'hover:border-purple-200',
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className={`bg-white rounded-2xl shadow-lg overflow-hidden transform transition-all duration-500 hover:-translate-y-3 hover:shadow-2xl cursor-pointer group border-2 border-transparent ${item.hoverColor}`}
              >
                <div className={`bg-gradient-to-r ${item.color} p-6 text-center transition-all duration-300 group-hover:scale-105`}>
                  <div className="text-5xl md:text-6xl animate-bounce-slow">{item.icon}</div>
                </div>
                <div className="p-6 text-center">
                  <h3 className="text-xl md:text-2xl font-bold mb-3 group-hover:text-indigo-600 transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-gray-600 text-sm md:text-base leading-relaxed">{item.description}</p>
                  <button className="mt-4 text-indigo-600 font-semibold hover:text-indigo-800 text-sm md:text-base transition-all duration-300 inline-flex items-center gap-1 group-hover:gap-2">
                    Learn More 
                    <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </StaggeredContainer>
        </div>

        {/* Features Grid Section - New */}
        <div className="bg-white py-16">
          <div className="max-w-7xl mx-auto px-4">
            <AnimatedSection delay={100} className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Why Choose Us</h2>
              <p className="text-gray-600 max-w-2xl mx-auto">
                We provide exceptional services backed by years of expertise
              </p>
            </AnimatedSection>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { title: '24/7 Support', description: 'Round-the-clock assistance for all your needs', icon: '🕒', delay: 0 },
                { title: 'Secure Platform', description: 'Enterprise-grade security for peace of mind', icon: '🔒', delay: 100 },
                { title: 'Fast Performance', description: 'Lightning-fast response times', icon: '⚡', delay: 200 },
                { title: 'Global Reach', description: 'Serving clients worldwide', icon: '🌍', delay: 300 },
              ].map((feature, idx) => (
                <AnimatedSection key={idx} delay={feature.delay}>
                  <div className="text-center p-6 rounded-xl bg-gray-50 hover:bg-gradient-to-br hover:from-indigo-50 hover:to-purple-50 transition-all duration-300 hover:scale-105">
                    <div className="text-4xl mb-3">{feature.icon}</div>
                    <h3 className="font-bold text-lg mb-2">{feature.title}</h3>
                    <p className="text-gray-600 text-sm">{feature.description}</p>
                  </div>
                </AnimatedSection>
              ))}
            </div>
          </div>
        </div>

        {/* Testimonial Section - New */}
        <div className="bg-gradient-to-r from-indigo-50 to-purple-50 py-16">
          <div className="max-w-4xl mx-auto px-4 text-center">
            <AnimatedSection delay={100}>
              <div className="text-6xl mb-4">"</div>
              <p className="text-xl md:text-2xl text-gray-700 italic mb-6">
                This platform has transformed how we operate. The tools and community support are exceptional!
              </p>
              <div className="flex justify-center items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                  JD
                </div>
                <div className="text-left">
                  <div className="font-bold">John Doe</div>
                  <div className="text-gray-500 text-sm">CEO, Tech Corp</div>
                </div>
              </div>
            </AnimatedSection>
          </div>
        </div>

        {/* Call to Action Banner with animation */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-12 md:py-16 overflow-hidden">
          <div className="max-w-4xl mx-auto text-center px-4 relative">
            <div className="absolute inset-0 opacity-10">
              <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                <path d="M0,0 L100,0 L100,100 L0,100 Z" fill="url(#gradient)" />
              </svg>
            </div>
            <AnimatedSection delay={100}>
              <h2 className="text-2xl md:text-4xl font-bold mb-4 animate-pulse-slow">
                Ready to Get Started?
              </h2>
              <p className="text-lg md:text-xl mb-6 md:mb-8">
                Join our community of innovators and unlock endless possibilities.
              </p>
              <button className="bg-white text-indigo-600 px-6 md:px-8 py-2 md:py-3 rounded-full font-bold hover:bg-gray-100 transition-all duration-300 transform hover:scale-105 hover:shadow-xl inline-flex items-center gap-2 group">
                Sign Up Now
                <svg className="w-5 h-5 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </button>
            </AnimatedSection>
          </div>
        </div>
      </div>
      <Footer />

      {/* Add custom animations to global styles */}
      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes bounce-slow {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-8px);
          }
        }

        @keyframes pulse-slow {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.85;
          }
        }

        .animate-fade-in-up {
          animation: fadeInUp 0.8s ease-out;
        }

        .animation-delay-200 {
          animation-delay: 0.2s;
        }

        .animate-bounce-slow {
          animation: bounce-slow 2s ease-in-out infinite;
        }

        .animate-pulse-slow {
          animation: pulse-slow 2s ease-in-out infinite;
        }
      `}</style>
    </>
  );
};

export default Home;