import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import homeBg from '../assets/Home_bg.jpg';

function Home() {
  const { currentUser } = useAuth();

  const services = [
    { label: 'Telemedicine', icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
      </svg>
    ) },
    { label: 'Digital Health Records', icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4M7 7h10a2 2 0 012 2v8a2 2 0 01-2 2H7a2 2 0 01-2-2V9a2 2 0 012-2z" />
      </svg>
    ) },
    { label: 'Medicine Availability', icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 3v12a4 4 0 108 0V3M7 13h10" />
      </svg>
    ) },
    { label: 'AI Symptom Checker', icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15M4.5 12h15M8 8l8 8M16 8l-8 8" />
      </svg>
    ) },
    { label: 'Offline Access', icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 12h18M5 19h14M5 5h14" />
      </svg>
    ) },
  ];

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section
        className="relative w-screen left-1/2 right-1/2 ml-[-50vw] mr-[-50vw] mt-[-2rem] min-h-[70vh] md:min-h-[80vh] flex items-center"
        style={{ backgroundImage: `url(${homeBg})`, backgroundSize: 'cover', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' }}
      >
        <div className="absolute inset-0 bg-black/50" />
        <div className="relative z-10 max-w-7xl mx-auto w-full px-6 py-16">
          <div className="max-w-2xl">
            <p className="text-sm md:text-base tracking-wide text-gray-100/90 uppercase mb-3">
              Bringing Healthcare to Rural Punjab
            </p>
            <h1 className="text-3xl md:text-5xl lg:text-6xl font-extrabold text-white leading-tight mb-8">
              Better Healthcare Access for Nabha & 173 Villages
            </h1>
            <div className="flex flex-col sm:flex-row gap-4">
            <Link to={currentUser ? '/profile' : '/auth'} className="inline-flex items-center justify-center rounded-lg bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 text-base font-semibold shadow-lg transition">
                Get Started
              </Link>
              <a href="#about" className="inline-flex items-center justify-center rounded-lg border border-white/80 text-white hover:bg-white hover:text-gray-900 px-6 py-3 text-base font-semibold transition">
                Learn More
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Service Icons Section */}
      <section className="max-w-7xl mx-auto px-6 -mt-10 md:-mt-12 relative z-20">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-6">
          {services.map((s) => (
            <div key={s.label} className="group bg-white rounded-xl shadow-sm hover:shadow-lg transition transform hover:-translate-y-0.5 hover:scale-[1.02] p-5 flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-full bg-gray-100 text-gray-700 flex items-center justify-center mb-3 group-hover:bg-red-50 group-hover:text-red-600 transition">
                {s.icon}
              </div>
              <span className="text-sm md:text-base font-medium text-gray-800">{s.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* About / Problem Section */}
      <section id="about" className="bg-white">
        <div className="max-w-4xl mx-auto px-6 py-16 md:py-20 text-center">
          <h2 className="text-2xl md:text-4xl font-bold text-gray-900 mb-6">Healthcare Challenges in Nabha</h2>
          <p className="text-base md:text-lg text-gray-600 leading-relaxed">
            Nabha and surrounding rural areas face major healthcare challenges. With only 11 doctors for 23 sanctioned posts, patients from 173 villages travel long distances, often to find specialists unavailable or medicines out of stock. Poor roads and lack of sanitation further worsen access.
          </p>
        </div>
      </section>

      {/* Impact / Outcomes Section */}
      <section className="bg-gray-50">
        <div className="max-w-5xl mx-auto px-6 py-16 md:py-20">
          <h2 className="text-2xl md:text-4xl font-bold text-gray-900 text-center mb-10">Our Solution for Rural Healthcare</h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
            {[
              'Multilingual Telemedicine App',
              'Digital Health Records (offline access)',
              'Real-time Medicine Availability',
              'AI-powered Symptom Checker',
              'Scalable Rural Health Model',
            ].map((item) => (
              <li key={item} className="flex items-start gap-3 bg-white rounded-xl p-4 shadow-sm">
                <span className="mt-1 inline-flex items-center justify-center w-6 h-6 rounded-full bg-green-100 text-green-700">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </span>
                <span className="text-gray-800 font-medium">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}

export default Home;