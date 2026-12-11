export default function HeroSection() {
  const scrollToProducts = () =>
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });

  return (
    <div className="relative h-screen w-full overflow-hidden bg-[#1A0F0A]">
      {/* Background Image */}
      <img
        src="/coffee/splash-banner.jpg"
        alt="Coffee"
        className="absolute inset-0 w-full h-full object-cover opacity-50"
      />
      {/* Vignette */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at center, transparent 40%, rgba(26,15,10,0.8) 100%)' }}
      />
      
      {/* Text overlays */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
        <h1 className="text-6xl md:text-8xl lg:text-9xl font-bold text-[#F5E6D3] mb-4 tracking-tight leading-tight drop-shadow-2xl">
          Experience<br />Coffee
        </h1>
        <p className="text-lg md:text-2xl text-[#C9B8A0] mb-12">Crafted to perfection. From bean to cup.</p>
        <button
          onClick={scrollToProducts}
          className="px-10 py-4 bg-gradient-to-r from-[#4F9C8F] to-[#3D8B7F] text-white rounded-full text-lg font-semibold shadow-2xl hover:scale-105 transition-transform"
        >
          Explore Collection ↓
        </button>
      </div>
    </div>
  );
}
